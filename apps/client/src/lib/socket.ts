import { io, type Socket } from 'socket.io-client';
import type {
  DispatchOfferEvent,
  DispatchNewJobEvent,
  ChatMessageEvent,
  TypingEvent,
} from '../types';

// ─── Socket instance (singleton) ────────────────────────────────────────────
let socket: Socket | null = null;

export function getSocket(): Socket | null {
  return socket;
}

export function connectSocket(userId: string, token: string): Socket {
  if (socket?.connected) return socket;

  socket = io(import.meta.env.VITE_SOCKET_URL ?? '/', {
    auth:       { userId, token },
    transports: ['websocket'],
    reconnectionAttempts: 5,
    reconnectionDelay:    1000,
  });

  socket.on('connect', () => {
    console.log('[Socket] Connected:', socket?.id);
  });

  socket.on('disconnect', (reason) => {
    console.log('[Socket] Disconnected:', reason);
  });

  socket.on('connect_error', (err) => {
    console.error('[Socket] Connection error:', err.message);
  });

  return socket;
}

export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}

// ─── Typed emitters ───────────────────────────────────────────────────────────
export const socketEmit = {
  postDispatchJob: (payload: {
    jobId: string; title: string; category: string;
    budgetMin: number; budgetMax: number; location: string;
    lat?: number; lng?: number; radius: number;
  }) => socket?.emit('dispatch:post', payload),

  sendOffer: (payload: {
    jobId: string; price: number; message: string; eta: string;
  }) => socket?.emit('dispatch:offer', payload),

  sendMessage: (payload: {
    jobId: string; content: string; type?: string;
  }) => socket?.emit('chat:send', payload),

  typing: (payload: { jobId: string; recipientId: string }) =>
    socket?.emit('chat:typing', payload),

  requestOnlineCount: () => socket?.emit('dispatch:online_count'),
};

// ─── Typed listeners ──────────────────────────────────────────────────────────
export const socketOn = {
  offerReceived: (cb: (e: DispatchOfferEvent) => void) => {
    socket?.on('dispatch:offer_received', cb);
    return () => socket?.off('dispatch:offer_received', cb);
  },
  newJob: (cb: (e: DispatchNewJobEvent) => void) => {
    socket?.on('dispatch:new_job', cb);
    return () => socket?.off('dispatch:new_job', cb);
  },
  onlineCount: (cb: (e: { count: number }) => void) => {
    socket?.on('dispatch:online_count', cb);
    return () => socket?.off('dispatch:online_count', cb);
  },
  chatMessage: (cb: (e: ChatMessageEvent) => void) => {
    socket?.on('chat:message', cb);
    return () => socket?.off('chat:message', cb);
  },
  typing: (cb: (e: TypingEvent) => void) => {
    socket?.on('chat:typing', cb);
    return () => socket?.off('chat:typing', cb);
  },
  milestoneUpdate: (cb: (e: { jobId: string; milestoneId: string; status: string }) => void) => {
    socket?.on('milestone:update', cb);
    return () => socket?.off('milestone:update', cb);
  },
  notification: (cb: (e: { title: string; body: string; type: string }) => void) => {
    socket?.on('notification:new', cb);
    return () => socket?.off('notification:new', cb);
  },
};