// DhiraConnect Web Client Socket Connection Service
// File: dhiraconnect-web/lib/socket.ts

import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const initSocket = (userId: string, username: string): Socket => {
  if (socket) {
    socket.disconnect();
  }

  const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5001';
  
  socket = io(socketUrl, {
    query: { userId, username },
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on('connect', () => {
    console.log(`🔌 Connected to realtime socket server: ${socketUrl} (ID: ${socket?.id})`);
  });

  socket.on('disconnect', (reason) => {
    console.log(`❌ Disconnected from socket server: ${reason}`);
  });

  return socket;
};

export const getSocket = (): Socket | null => {
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinChatRoom = (roomId: string) => {
  if (socket) {
    socket.emit('join_room', roomId);
  }
};

export const sendTypingStatus = (roomId: string, isTyping: boolean) => {
  if (socket) {
    socket.emit('typing', { roomId, isTyping });
  }
};

export const sendRealtimeMessage = (roomId: string, message: any) => {
  if (socket) {
    socket.emit('send_message', { roomId, message });
  }
};

export const emitMessageReceipt = (messageId: string, roomId: string, status: 'delivered' | 'read') => {
  if (socket) {
    socket.emit('message_status', { messageId, roomId, status });
  }
};
