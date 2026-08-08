import { Response, NextFunction } from 'express';
import { roomService } from '../services/roomService';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export class RoomController {
  async createRoom(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'UNAUTHORIZED' });
      }
      const { name } = req.body;
      const room = await roomService.createRoom({
        name,
        hostId: req.user.userId
      });
      return res.status(201).json(room);
    } catch (err) {
      next(err);
    }
  }

  async joinRoom(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'UNAUTHORIZED' });
      }
      const { roomCode } = req.body;
      const result = await roomService.joinRoom({
        roomCode,
        userId: req.user.userId
      });
      return res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  async getRoomDetails(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const roomCode = req.params.roomCode;
      const details = await roomService.getRoomDetails(roomCode);
      return res.status(200).json(details);
    } catch (err) {
      next(err);
    }
  }

  async deleteRoom(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'UNAUTHORIZED' });
      }
      const roomId = req.params.roomId;
      const result = await roomService.deleteRoom(roomId, req.user.userId);
      return res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }
}

export const roomController = new RoomController();
