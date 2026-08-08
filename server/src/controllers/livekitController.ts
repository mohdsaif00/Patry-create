import { Response, NextFunction } from 'express';
import { livekitService } from '../services/livekitService';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export class LiveKitController {
  async getToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Authentication required' });
      }

      const { roomCode } = req.body;
      if (!roomCode) {
        return res.status(400).json({ error: 'BAD_REQUEST', message: 'roomCode is required' });
      }

      const result = await livekitService.generateToken({
        roomCode,
        userId: req.user.userId
      });

      return res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }
}

export const livekitController = new LiveKitController();
