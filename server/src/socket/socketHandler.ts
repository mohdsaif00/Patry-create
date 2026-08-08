import { Server as SocketIOServer, Socket } from 'socket.io';
import { redisClient } from '../redis/redisClient';

export function setupSocketIO(io: SocketIOServer) {
  io.on('connection', (socket: Socket) => {
    console.log(`[Socket.IO Connected]: Socket ID ${socket.id}`);

    // room:join
    socket.on('room:join', async (data: { roomCode: string; userId: string; name: string }) => {
      const { roomCode, userId, name } = data;
      const formattedCode = roomCode ? roomCode.trim().toUpperCase() : '';

      socket.join(formattedCode);
      await redisClient.set(`socket:${socket.id}:user`, userId);
      await redisClient.set(`socket:${socket.id}:room`, formattedCode);

      console.log(`User ${userId} (${name}) joined room socket group ${formattedCode}`);

      // Broadcast to other users in room
      socket.to(formattedCode).emit('room:user-joined', {
        userId,
        name,
        socketId: socket.id,
        timestamp: new Date().toISOString()
      });
    });

    // room:leave
    socket.on('room:leave', async (data: { roomCode: string; userId: string }) => {
      const { roomCode, userId } = data;
      const formattedCode = roomCode ? roomCode.trim().toUpperCase() : '';

      socket.leave(formattedCode);
      socket.to(formattedCode).emit('room:user-left', {
        userId,
        socketId: socket.id,
        timestamp: new Date().toISOString()
      });
    });

    // room:ended (host ends room)
    socket.on('room:ended', (data: { roomCode: string }) => {
      const { roomCode } = data;
      io.to(roomCode).emit('room:ended', {
        roomCode,
        message: 'The host has ended this watch session.'
      });
    });

    // WebRTC Signaling stubs prepared for future Phase 3
    socket.on('webrtc:offer', (data: { roomCode: string; offer: any; senderId: string }) => {
      socket.to(data.roomCode).emit('webrtc:offer', data);
    });

    socket.on('webrtc:answer', (data: { roomCode: string; answer: any; senderId: string }) => {
      socket.to(data.roomCode).emit('webrtc:answer', data);
    });

    socket.on('webrtc:ice-candidate', (data: { roomCode: string; candidate: any; senderId: string }) => {
      socket.to(data.roomCode).emit('webrtc:ice-candidate', data);
    });

    socket.on('disconnect', async () => {
      const userId = await redisClient.get(`socket:${socket.id}:user`);
      const roomCode = await redisClient.get(`socket:${socket.id}:room`);

      if (roomCode && userId) {
        socket.to(roomCode).emit('room:user-left', {
          userId,
          socketId: socket.id,
          timestamp: new Date().toISOString()
        });
      }

      await redisClient.del(`socket:${socket.id}:user`);
      await redisClient.del(`socket:${socket.id}:room`);
      console.log(`[Socket.IO Disconnected]: Socket ID ${socket.id}`);
    });
  });
}
