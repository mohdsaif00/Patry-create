import { localDb, RoomEntity, RoomParticipantEntity, UserEntity } from '../database/db';
import { redisClient } from '../redis/redisClient';
import { AppError } from '../middleware/errorHandler';

export interface CreateRoomDTO {
  name: string;
  hostId: string;
}

export interface JoinRoomDTO {
  roomCode: string;
  userId: string;
}

export class RoomService {
  private generateRoomCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = 'WT-';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  async createRoom(dto: CreateRoomDTO) {
    const { name, hostId } = dto;
    const host = localDb.users.get(hostId);
    if (!host) {
      throw new AppError('Host user not found', 404, 'USER_NOT_FOUND');
    }

    let roomCode = this.generateRoomCode();
    while (localDb.rooms.has(roomCode)) {
      roomCode = this.generateRoomCode();
    }

    const roomId = `room_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours default expiry

    const newRoom: RoomEntity = {
      id: roomId,
      roomCode,
      name: name || `${host.name}'s Watch Room`,
      hostId,
      status: 'WAITING',
      createdAt: now,
      expiresAt
    };

    localDb.rooms.set(newRoom.id, newRoom);
    localDb.rooms.set(newRoom.roomCode, newRoom);

    // Host joins as first participant automatically
    const participant: RoomParticipantEntity = {
      id: `part_${Date.now()}`,
      roomId: newRoom.id,
      userId: hostId,
      joinedAt: now,
      leftAt: null
    };
    localDb.roomParticipants.set(`${newRoom.id}:${hostId}`, participant);

    // Update Redis presence
    await redisClient.sadd(`room:${newRoom.id}:participants`, hostId);
    await redisClient.set(`room:${newRoom.roomCode}:status`, 'WAITING');

    return {
      roomId: newRoom.id,
      roomCode: newRoom.roomCode,
      roomName: newRoom.name,
      hostId: newRoom.hostId,
      status: newRoom.status,
      createdAt: newRoom.createdAt
    };
  }

  async joinRoom(dto: JoinRoomDTO) {
    const { roomCode, userId } = dto;
    const formattedCode = roomCode.trim().toUpperCase();

    const room = localDb.rooms.get(formattedCode);
    if (!room) {
      throw new AppError('Room not found with provided code', 404, 'ROOM_NOT_FOUND');
    }

    if (room.status === 'ENDED' || room.status === 'EXPIRED') {
      throw new AppError('Room has ended or expired', 400, 'ROOM_EXPIRED');
    }

    const user = localDb.users.get(userId);
    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    // Get current active participants
    const activeParticipants: RoomParticipantEntity[] = [];
    for (const p of localDb.roomParticipants.values()) {
      if (p.roomId === room.id && !p.leftAt) {
        activeParticipants.push(p);
      }
    }

    const isAlreadyInRoom = activeParticipants.some(p => p.userId === userId);

    // Check maximum 2 participants rule
    if (!isAlreadyInRoom && activeParticipants.length >= 2) {
      throw new AppError('Room is full. Maximum 2 participants allowed.', 400, 'ROOM_FULL');
    }

    if (!isAlreadyInRoom) {
      const newParticipant: RoomParticipantEntity = {
        id: `part_${Date.now()}`,
        roomId: room.id,
        userId,
        joinedAt: new Date(),
        leftAt: null
      };
      localDb.roomParticipants.set(`${room.id}:${userId}`, newParticipant);
      activeParticipants.push(newParticipant);
    }

    // Update room state to ACTIVE if 2 participants present
    if (activeParticipants.length >= 2) {
      room.status = 'ACTIVE';
      await redisClient.set(`room:${room.roomCode}:status`, 'ACTIVE');
    }

    // Redis presence sync
    await redisClient.sadd(`room:${room.id}:participants`, userId);

    // Fetch details of all participants
    const participantDetails = activeParticipants.map(p => {
      const u = localDb.users.get(p.userId);
      return {
        id: p.id,
        userId: p.userId,
        name: u?.name || 'Participant',
        email: u?.email || '',
        avatar: u?.avatar || '',
        joinedAt: p.joinedAt,
        isHost: p.userId === room.hostId
      };
    });

    const hostUser = localDb.users.get(room.hostId);

    return {
      room: {
        id: room.id,
        roomCode: room.roomCode,
        name: room.name,
        hostId: room.hostId,
        status: room.status,
        createdAt: room.createdAt
      },
      host: hostUser ? { id: hostUser.id, name: hostUser.name, email: hostUser.email } : null,
      participants: participantDetails
    };
  }

  async getRoomDetails(roomCode: string) {
    const formattedCode = roomCode.trim().toUpperCase();
    const room = localDb.rooms.get(formattedCode);
    if (!room) {
      throw new AppError('Room not found', 404, 'ROOM_NOT_FOUND');
    }

    const activeParticipants: any[] = [];
    for (const p of localDb.roomParticipants.values()) {
      if (p.roomId === room.id && !p.leftAt) {
        const u = localDb.users.get(p.userId);
        activeParticipants.push({
          id: p.id,
          userId: p.userId,
          name: u?.name || 'User',
          email: u?.email || '',
          avatar: u?.avatar || '',
          joinedAt: p.joinedAt,
          isHost: p.userId === room.hostId
        });
      }
    }

    const hostUser = localDb.users.get(room.hostId);

    return {
      id: room.id,
      roomCode: room.roomCode,
      name: room.name,
      status: room.status,
      createdAt: room.createdAt,
      host: hostUser ? { id: hostUser.id, name: hostUser.name, email: hostUser.email } : null,
      participants: activeParticipants
    };
  }

  async leaveRoom(roomId: string, userId: string) {
    const participantKey = `${roomId}:${userId}`;
    const p = localDb.roomParticipants.get(participantKey);
    if (p) {
      p.leftAt = new Date();
    }
    await redisClient.srem(`room:${roomId}:participants`, userId);

    // Update room state if empty
    const remainingCount = await redisClient.scard(`room:${roomId}:participants`);
    const room = localDb.rooms.get(roomId);
    if (room && remainingCount === 0) {
      room.status = 'WAITING';
    }

    return { message: 'Left room successfully' };
  }

  async deleteRoom(roomId: string, hostId: string) {
    const room = localDb.rooms.get(roomId);
    if (!room) {
      throw new AppError('Room not found', 404, 'ROOM_NOT_FOUND');
    }

    if (room.hostId !== hostId) {
      throw new AppError('Only the host can end this room', 403, 'UNAUTHORIZED_HOST_ONLY');
    }

    room.status = 'ENDED';
    await redisClient.set(`room:${room.roomCode}:status`, 'ENDED');
    await redisClient.del(`room:${roomId}:participants`);

    return { message: 'Room ended successfully', roomId };
  }
}

export const roomService = new RoomService();
