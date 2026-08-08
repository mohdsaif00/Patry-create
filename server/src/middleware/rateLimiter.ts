import { Request, Response, NextFunction } from 'express';

interface RateLimitStore {
  [ip: string]: {
    count: number;
    resetTime: number;
  };
}

const stores: { [key: string]: RateLimitStore } = {};

/**
 * Lightweight in-memory rate limiter middleware for production hardening.
 * @param windowMs Time window in milliseconds (e.g., 15 * 60 * 1000 for 15 minutes)
 * @param maxMax Maximum requests per window
 * @param key Prefix for rate limit store
 */
export const createRateLimiter = (windowMs: number, maxRequests: number, key: string = 'global') => {
  if (!stores[key]) {
    stores[key] = {};
  }

  // Cleanup expired entries periodically
  setInterval(() => {
    const now = Date.now();
    const store = stores[key];
    for (const ip in store) {
      if (store[ip].resetTime < now) {
        delete store[ip];
      }
    }
  }, windowMs);

  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown-ip';
    const now = Date.now();
    const store = stores[key];

    if (!store[ip] || store[ip].resetTime < now) {
      store[ip] = {
        count: 1,
        resetTime: now + windowMs
      };
      return next();
    }

    store[ip].count += 1;

    if (store[ip].count > maxRequests) {
      return res.status(429).json({
        error: 'TOO_MANY_REQUESTS',
        message: 'Too many requests from this IP, please try again later.',
        retryAfterMs: store[ip].resetTime - now
      });
    }

    next();
  };
};

export const authRateLimiter = createRateLimiter(15 * 60 * 1000, 20, 'auth'); // 20 requests per 15 mins for login/register
export const tokenRateLimiter = createRateLimiter(1 * 60 * 1000, 30, 'livekit_token'); // 30 requests per minute for LiveKit tokens
