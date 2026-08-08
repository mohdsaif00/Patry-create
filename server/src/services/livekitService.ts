import { AccessToken } from 'livekit-server-sdk';
import { config } from '../config/env';
import { localDb } from '../database/db';
import { AppError } from '../middleware/errorHandler';

export interface GenerateTokenDTO {
  roomCode: string;
  userId: string;
}

export class LiveKitService {
  async generateToken(dto: GenerateTokenDTO) {
    const { roomCode, userId } = dto;
    const formattedCode = roomCode ? roomCode.trim().toUpperCase() : '';

    // 1. Verify user exists
    const user = localDb.users.get(userId);
    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    // 2. Verify room exists
    const room = localDb.rooms.get(formattedCode);
    if (!room) {
      throw new AppError('Room not found', 404, 'ROOM_NOT_FOUND');
    }

    // 3. Verify room is active or waiting
    if (room.status === 'ENDED' || room.status === 'EXPIRED') {
      throw new AppError('Room has ended or expired', 400, 'ROOM_EXPIRED');
    }

    // 4. Verify participant authorization & room capacity limit
    const activeParticipants: string[] = [];
    for (const p of localDb.roomParticipants.values()) {
      if (p.roomId === room.id && !p.leftAt) {
        activeParticipants.push(p.userId);
      }
    }

    const isParticipant = activeParticipants.includes(userId);
    if (!isParticipant && activeParticipants.length >= config.maxRoomParticipants) {
      throw new AppError('Room is full. Maximum 2 participants allowed.', 400, 'ROOM_FULL');
    }

    // 5. Generate LiveKit Access Token
    const apiKey = config.livekitApiKey;
    const apiSecret = config.livekitApiSecret;

    const at = new AccessToken(apiKey, apiSecret, {
      identity: user.id,
      name: user.name,
      metadata: JSON.stringify({
        email: user.email,
        avatar: user.avatar,
        isHost: room.hostId === user.id
      }),
      ttl: '24h'
    });

    at.addGrant({
      roomJoin: true,
      room: room.roomCode,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true
    });

    const token = await at.toJwt();

    return {
      token,
      livekitUrl: config.livekitUrl,
      roomCode: room.roomCode,
      user: {
        id: user.id,
        name: user.name,
        isHost: room.hostId === user.id
      }
    };
  }
}

export const livekitService = new LiveKitService();
