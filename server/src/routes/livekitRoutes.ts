import { Router } from 'express';
import { livekitController } from '../controllers/livekitController';
import { authMiddleware } from '../middleware/authMiddleware';
import { createRateLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/token', authMiddleware, createRateLimiter(30, 60), (req, res, next) => livekitController.getToken(req, res, next));

export default router;
