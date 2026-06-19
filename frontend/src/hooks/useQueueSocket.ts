import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import type { ServiceType } from '../types/queue';

function resolveSocketUrl(): string {
  const raw = import.meta.env.VITE_API_URL || 'http://localhost:3000';
  return raw.replace(/\/api\/?$/, '').replace(/\/$/, '');
}

export function useQueueSocket(
  stationId: string | undefined,
  serviceTypes: ServiceType[],
  onUpdate: () => void,
) {
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  useEffect(() => {
    if (!stationId) return;

    const socket: Socket = io(resolveSocketUrl(), { transports: ['websocket'] });

    serviceTypes.forEach((serviceType) => {
      socket.emit('queue:join-room', { stationId, serviceType });
    });

    const handleUpdate = () => onUpdateRef.current();
    socket.on('queue:updated', handleUpdate);
    socket.on('ticket:called', handleUpdate);

    return () => {
      socket.off('queue:updated', handleUpdate);
      socket.off('ticket:called', handleUpdate);
      socket.disconnect();
    };
  }, [stationId, serviceTypes.join(',')]);
}
