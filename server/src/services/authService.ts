import { localDb, UserEntity, SessionEntity } from '../database/db';
import { hashPassword, verifyPassword, hashToken } from '../utils/hash';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { AppError } from '../middleware/errorHandler';

export interface RegisterDTO {
  name: string;
  email: string;
  password: string;
  avatar?: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export class AuthService {
  async register(dto: RegisterDTO) {
    const { name, email, password, avatar } = dto;

    if (!email || !email.includes('@')) {
      throw new AppError('Invalid email address format', 400, 'INVALID_EMAIL');
    }
    if (!password || password.length < 6) {
      throw new AppError('Password must be at least 6 characters long', 400, 'WEAK_PASSWORD');
    }

    const existingUser = localDb.users.get(email.toLowerCase());
    if (existingUser) {
      throw new AppError('A user with this email address already exists', 409, 'EMAIL_EXISTS');
    }

    const passwordHash = await hashPassword(password);
    const userId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date();

    const newUser: UserEntity = {
      id: userId,
      name,
      email: email.toLowerCase(),
      passwordHash,
      avatar: avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      createdAt: now,
      updatedAt: now
    };

    localDb.users.set(newUser.id, newUser);
    localDb.users.set(newUser.email, newUser);

    const accessToken = generateAccessToken({ userId: newUser.id, email: newUser.email });
    const refreshToken = generateRefreshToken({ userId: newUser.id, email: newUser.email });

    const session: SessionEntity = {
      id: `sess_${Date.now()}`,
      userId: newUser.id,
      refreshTokenHash: await hashToken(refreshToken),
      createdAt: now,
      expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    };
    localDb.sessions.set(session.id, session);

    return {
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        avatar: newUser.avatar,
        createdAt: newUser.createdAt
      },
      tokens: {
        accessToken,
        refreshToken
      }
    };
  }

  async login(dto: LoginDTO) {
    const { email, password } = dto;
    if (!email || !password) {
      throw new AppError('Email and password are required', 400, 'INVALID_INPUT');
    }

    const user = localDb.users.get(email.toLowerCase());
    if (!user) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const accessToken = generateAccessToken({ userId: user.id, email: user.email });
    const refreshToken = generateRefreshToken({ userId: user.id, email: user.email });

    const now = new Date();
    const session: SessionEntity = {
      id: `sess_${Date.now()}`,
      userId: user.id,
      refreshTokenHash: await hashToken(refreshToken),
      createdAt: now,
      expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    };
    localDb.sessions.set(session.id, session);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        createdAt: user.createdAt
      },
      tokens: {
        accessToken,
        refreshToken
      }
    };
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) {
      throw new AppError('Refresh token is required', 400, 'MISSING_REFRESH_TOKEN');
    }

    try {
      const payload = verifyRefreshToken(refreshToken);
      const user = localDb.users.get(payload.userId);
      if (!user) {
        throw new AppError('User not found', 404, 'USER_NOT_FOUND');
      }

      const accessToken = generateAccessToken({ userId: user.id, email: user.email });
      const newRefreshToken = generateRefreshToken({ userId: user.id, email: user.email });

      return {
        accessToken,
        refreshToken: newRefreshToken
      };
    } catch {
      throw new AppError('Invalid or expired refresh token', 401, 'INVALID_REFRESH_TOKEN');
    }
  }

  async getCurrentUser(userId: string) {
    const user = localDb.users.get(userId);
    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      createdAt: user.createdAt
    };
  }

  async logout(userId: string) {
    // Clear active user sessions
    for (const [id, session] of localDb.sessions.entries()) {
      if (session.userId === userId) {
        localDb.sessions.delete(id);
      }
    }
    return { message: 'Logged out successfully' };
  }
}

export const authService = new AuthService();
