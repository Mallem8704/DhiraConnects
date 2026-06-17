// DhiraConnect Realtime Socket.IO Server
// File: dhiraconnect-realtime/src/index.ts

import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { createClient } from 'redis';
import { createAdapter } from '@socket.io/redis-adapter';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());

const httpServer = createServer(app);
const PORT = process.env.PORT || 5001;

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Configure Redis Adapter for Multi-Node Pub/Sub Scaling
async function setupRedisAdapter() {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  try {
    const pubClient = createClient({ url: redisUrl });
    const subClient = pubClient.duplicate();

    await Promise.all([pubClient.connect(), subClient.connect()]);
    io.adapter(createAdapter(pubClient, subClient));
    console.log('✓ Socket.IO Redis Adapter Integrated Successfully');
  } catch (err: any) {
    console.warn('⚠ Redis Adapter Configuration Failed. Falling back to local adapter. Error:', err.message);
  }
}

// Socket event listeners
io.on('connection', (socket) => {
  const userId = socket.handshake.query.userId as string;
  const username = socket.handshake.query.username as string;

  if (userId) {
    console.log(`🔌 User connected: ${username || 'User'} (${userId}) [Socket ID: ${socket.id}]`);
    socket.join(`user:${userId}`);
    
    // Broadcast user presence status
    io.emit('presence_status', { userId, status: 'online' });
  }

  // A. Join Room Channel
  socket.on('join_room', (roomId: string) => {
    socket.join(`room:${roomId}`);
    console.log(`Joined Room: ${roomId} [Socket ID: ${socket.id}]`);
  });

  // B. Typing Status
  socket.on('typing', (data: { roomId: string; isTyping: boolean }) => {
    socket.to(`room:${data.roomId}`).emit('typing_broadcast', {
      userId,
      username: username || 'Classmate',
      isTyping: data.isTyping
    });
  });

  // C. Send Message Realtime Broadcast
  socket.on('send_message', (data: { roomId: string; message: any }) => {
    // Broadcast new message event to all active room members
    io.to(`room:${data.roomId}`).emit('new_message', {
      roomId: data.roomId,
      message: data.message
    });
  });

  // D. Message Receipts (Delivered / Read status)
  socket.on('message_status', (data: { messageId: string; roomId: string; status: string }) => {
    socket.to(`room:${data.roomId}`).emit('message_status_broadcast', {
      messageId: data.messageId,
      status: data.status
    });
  });

  // E. Disconnection Event
  socket.on('disconnect', () => {
    if (userId) {
      console.log(`❌ User disconnected: ${username || 'User'} (${userId})`);
      io.emit('presence_status', { userId, status: 'offline', lastSeen: new Date() });
    }
  });
});

// Start Server
async function main() {
  await setupRedisAdapter();
  httpServer.listen(PORT, () => {
    console.log(`📡 Realtime Socket.IO engine running on port ${PORT}`);
  });
}

main();
