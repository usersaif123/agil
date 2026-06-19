import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

function resolveSocketUrl(): string {
  const raw = import.meta.env.VITE_API_URL || 'http://localhost:3000';
  return raw.replace(/\/api\/?$/, '').replace(/\/$/, '');
}

export function useDeliverySocket(
  stationId: string | undefined,
  onUpdate: () => void,
) {
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  useEffect(() => {
    if (!stationId) return;

    const socket: Socket = io(resolveSocketUrl(), { transports: ['websocket'] });

    socket.emit('station:join-room', { stationId });

    const handleUpdate = () => onUpdateRef.current();
    socket.on('delivery:status', handleUpdate);

    return () => {
      socket.off('delivery:status', handleUpdate);
      socket.disconnect();
    };
  }, [stationId]);
}
