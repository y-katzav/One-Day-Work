import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { WS_URL } from '../constants/config';
import { useAuthStore } from '../store/authStore';

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);
  const userId = useAuthStore((s) => s.user?.id);

  useEffect(() => {
    if (!userId) return;

    const socket = io(`${WS_URL}/notifications`, {
      query: { userId },
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      console.log('Socket connected');
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [userId]);

  const onNotification = useCallback((handler: (data: any) => void) => {
    socketRef.current?.on('notification', handler);
    return () => {
      socketRef.current?.off('notification', handler);
    };
  }, []);

  return { socket: socketRef.current, onNotification };
}

export function useChatSocket(shiftMatchId: string) {
  const socketRef = useRef<Socket | null>(null);
  const userId = useAuthStore((s) => s.user?.id);

  useEffect(() => {
    if (!userId || !shiftMatchId) return;

    const socket = io(`${WS_URL}/chat`, {
      query: { userId },
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      socket.emit('joinRoom', { shiftMatchId });
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [userId, shiftMatchId]);

  const onNewMessage = useCallback((handler: (data: any) => void) => {
    socketRef.current?.on('newMessage', handler);
    return () => {
      socketRef.current?.off('newMessage', handler);
    };
  }, []);

  return { socket: socketRef.current, onNewMessage };
}
