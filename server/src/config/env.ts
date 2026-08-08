import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/watchtogether?schema=public',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  jwtSecret: process.env.JWT_SECRET || 'watchtogether_jwt_super_secret_key_2026',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'watchtogether_jwt_refresh_secret_key_2026',
  accessTokenExpiresIn: '15m',
  refreshTokenExpiresIn: '7d',
  maxRoomParticipants: 2,
  roomInactiveTimeoutMs: 30 * 60 * 1000, // 30 minutes
  livekitUrl: process.env.LIVEKIT_URL || 'wss://watchtogether-demo.livekit.cloud',
  livekitApiKey: process.env.LIVEKIT_API_KEY || 'devkey',
  livekitApiSecret: process.env.LIVEKIT_API_SECRET || 'secret_2026_watchtogether_livekit_key_super_secure',
};
