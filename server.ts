import express from 'express';
import http from 'http';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import { Server as SocketIOServer } from 'socket.io';
import { createServer as createViteServer } from 'vite';

import authRoutes from './server/src/routes/authRoutes';
import roomRoutes from './server/src/routes/roomRoutes';
import livekitRoutes from './server/src/routes/livekitRoutes';
import { errorHandler } from './server/src/middleware/errorHandler';
import { setupSocketIO } from './server/src/socket/socketHandler';
import { authRateLimiter, tokenRateLimiter } from './server/src/middleware/rateLimiter';
import { runPhase6TestSuite } from './server/src/tests/runPhase6Tests';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Security Middleware
  app.use(cors({ origin: true, credentials: true }));
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false
    })
  );
  app.use(express.json());

  // Create HTTP Server & Socket.IO
  const server = http.createServer(app);
  const io = new SocketIOServer(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  setupSocketIO(io);

  // Health Check Endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'WatchTogether Backend API',
      timestamp: new Date().toISOString()
    });
  });

  // Phase 6 Automated API Test Suite Endpoint
  app.get('/api/test-suite', async (req, res) => {
    const results = await runPhase6TestSuite();
    res.status(results.success ? 200 : 500).json(results);
  });

  // REST API Routes
  app.use('/api/auth', authRateLimiter, authRoutes);
  app.use('/api/rooms', roomRoutes);
  app.use('/api/livekit', tokenRateLimiter, livekitRoutes);

  // Error Handler
  app.use(errorHandler);

  // Vite Integration for Development / Production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 WatchTogether full-stack backend running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
