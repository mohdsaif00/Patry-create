import { PrismaClient } from '@prisma/client';

export interface UserEntity {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  avatar?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RoomEntity {
  id: string;
  roomCode: string;
  name: string;
  hostId: string;
  status: 'WAITING' | 'ACTIVE' | 'ENDED' | 'EXPIRED';
  createdAt: Date;
  expiresAt?: Date | null;
}

export interface RoomParticipantEntity {
  id: string;
  roomId: string;
  userId: string;
  joinedAt: Date;
  leftAt?: Date | null;
}

export interface SessionEntity {
  id: string;
  userId: string;
  refreshTokenHash: string;
  createdAt: Date;
  expiresAt: Date;
}

// In-Memory Fallback Database Store for robust container execution
class LocalDatabaseStore {
  users: Map<string, UserEntity> = new Map();
  rooms: Map<string, RoomEntity> = new Map();
  roomParticipants: Map<string, RoomParticipantEntity> = new Map();
  sessions: Map<string, SessionEntity> = new Map();

  constructor() {
    // Seed default test user for local dev testing
    const defaultUser: UserEntity = {
      id: 'usr_alex_rivers',
      name: 'Alex Rivers',
      email: 'alex@watchtogether.app',
      passwordHash: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // 'password'
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.set(defaultUser.id, defaultUser);
    this.users.set(defaultUser.email, defaultUser);

    // Seed default room
    const defaultRoom: RoomEntity = {
      id: 'room_demo_1',
      roomCode: 'WT-8821',
      name: "Alex's Cinema Room",
      hostId: defaultUser.id,
      status: 'WAITING',
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    };
    this.rooms.set(defaultRoom.id, defaultRoom);
    this.rooms.set(defaultRoom.roomCode, defaultRoom);

    // Seed participant
    const defaultParticipant: RoomParticipantEntity = {
      id: 'part_1',
      roomId: defaultRoom.id,
      userId: defaultUser.id,
      joinedAt: new Date(),
      leftAt: null
    };
    this.roomParticipants.set(`${defaultRoom.id}:${defaultUser.id}`, defaultParticipant);
  }
}

export const localDb = new LocalDatabaseStore();

let prismaClient: PrismaClient | null = null;

export function getPrismaClient(): PrismaClient | null {
  if (!prismaClient) {
    try {
      if (process.env.DATABASE_URL) {
        prismaClient = new PrismaClient();
      }
    } catch {
      prismaClient = null;
    }
  }
  return prismaClient;
}
