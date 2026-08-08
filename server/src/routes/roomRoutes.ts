import { Router } from 'express';
import { roomController } from '../controllers/roomController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/', authMiddleware, (req, res, next) => roomController.createRoom(req, res, next));
router.post('/join', authMiddleware, (req, res, next) => roomController.joinRoom(req, res, next));
router.get('/:roomCode', (req, res, next) => roomController.getRoomDetails(req, res, next));
router.delete('/:roomId', authMiddleware, (req, res, next) => roomController.deleteRoom(req, res, next));

export default router;
