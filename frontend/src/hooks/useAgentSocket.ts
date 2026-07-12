import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

function resolveSocketUrl(): string {
  const raw = import.meta.env.VITE_API_URL || 'http://localhost:3000';
  return raw.replace(/\/api\/?$/, '').replace(/\/$/, '');
}

export function useAgentSocket(
  stationId: string | undefined,
  onNewTicket: () => void,
  onUpdate: () => void,
) {
  const onNewTicketRef = useRef(onNewTicket);
  const onUpdateRef = useRef(onUpdate);

  useEffect(() => {
    onNewTicketRef.current = onNewTicket;
    onUpdateRef.current = onUpdate;
  });

  useEffect(() => {
    if (!stationId) return;

    const socket: Socket = io(resolveSocketUrl(), { transports: ['websocket'] });

    socket.emit('station:join-room', { stationId });

    const handleNewTicket = () => onNewTicketRef.current();
    const handleUpdate = () => onUpdateRef.current();
    socket.on('agent:new-ticket', handleNewTicket);
    socket.on('queue:updated', handleUpdate);
    socket.on('ticket:called', handleUpdate);

    return () => {
      socket.off('agent:new-ticket', handleNewTicket);
      socket.off('queue:updated', handleUpdate);
      socket.off('ticket:called', handleUpdate);
      socket.disconnect();
    };
  }, [stationId]);
}
