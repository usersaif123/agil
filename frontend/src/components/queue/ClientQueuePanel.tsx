import { useState, useEffect, useRef, useMemo } from 'react';
import { useQueries, useMutation, useQueryClient } from '@tanstack/react-query';
import { getStationQueues, cancelTicket } from '@/services/queue';
import { useQueueSocket } from '@/hooks/useQueueSocket';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RatingCard } from './RatingCard';
import {
  SERVICE_LABELS,
  SERVICE_TYPES,
  type QueueTicket,
  type Station,
} from '@/types/queue';

const ACTIVE_STATUSES = ['waiting', 'called', 'in_progress'];

function statusBadgeClass(status: QueueTicket['status']) {
  switch (status) {
    case 'waiting':
      return 'badge-waiting';
    case 'called':
      return 'badge-called';
    case 'in_progress':
      return 'badge-in-progress';
    case 'done':
      return 'badge-done';
    case 'no_show':
      return 'badge-no-show';
    default:
      return 'badge-waiting';
  }
}

interface ClientQueuePanelProps {
  stations: Station[];
}

function TicketCard({ ticket, onCancel, isNotified }: { ticket: QueueTicket; onCancel: () => void; isNotified: boolean }) {
  const isCalled = ticket.status === 'called' || ticket.status === 'in_progress';
  const isWaiting = ticket.status === 'waiting';

  return (
    <div
      className={cn(
        'agil-card p-5',
        isCalled && 'border-primary/50 shadow-glow',
        isNotified && 'ring-2 ring-primary',
      )}
    >
      {isNotified && isCalled && (
        <div className="mb-3 flex items-center gap-2 rounded-sm bg-primary/10 p-2 text-sm font-semibold text-primary">
          <Bell className="h-4 w-4" />
          It's your turn! Please proceed to counter {ticket.counterNumber ? `#${ticket.counterNumber}` : 'the bay'}.
        </div>
      )}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="kpi-label">{SERVICE_LABELS[ticket.serviceType]}</p>
          <p className="mt-1 font-display text-lg font-bold text-foreground">
            {ticket.ticketNumber}
          </p>
        </div>
        <span className={statusBadgeClass(ticket.status)}>
          {ticket.status.replace('_', ' ')}
        </span>
      </div>

      {isWaiting && (
        <div className="mt-6 text-center">
          <p className="kpi-label">Your position</p>
          <p className="queue-position mt-1">#{ticket.position}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Est. wait ~{ticket.estimatedWaitMinutes} min
          </p>
        </div>
      )}

      {!isWaiting && (
        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
          {ticket.eta != null && (
            <div>
              <dt className="text-muted-foreground">Your ETA</dt>
              <dd className="font-semibold">{ticket.eta} min</dd>
            </div>
          )}
        </dl>
      )}

      {isCalled && (
        <p className="mt-4 rounded-sm border border-primary/30 bg-[color-mix(in_srgb,var(--agil-yellow)_10%,transparent)] p-3 text-center text-sm font-semibold text-primary">
          Your turn — please proceed to counter {ticket.counterNumber ? `#${ticket.counterNumber}` : 'the bay'}!
        </p>
      )}

      {ACTIVE_STATUSES.includes(ticket.status) && (
        <Button variant="outline" size="sm" className="mt-4 w-full" onClick={onCancel}>
          Cancel ticket
        </Button>
      )}
    </div>
  );
}

export function ClientQueuePanel({ stations }: ClientQueuePanelProps) {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const [notifiedTicketIds, setNotifiedTicketIds] = useState<Set<string>>(new Set());
  const previousStatusesRef = useRef<Map<string, QueueTicket['status']>>(new Map());
  const notifiedRef = useRef(notifiedTicketIds);

  useEffect(() => {
    notifiedRef.current = notifiedTicketIds;
  });

  const stationQueries = useQueries({
    queries: stations.map((station) => ({
      queryKey: ['queue', station._id],
      queryFn: () => getStationQueues(station._id),
      enabled: !!station._id,
    })),
  });

  const isLoading = stationQueries.some((q) => q.isLoading);
  const error = stationQueries.find((q) => q.error)?.error;

  const myTickets = stationQueries
    .flatMap((q) => q.data?.lanes ?? [])
    .flatMap((lane) => lane.tickets)
    .filter((t) => t.clientId === user?.id && ACTIVE_STATUSES.includes(t.status));

  const currentRatingTicket = useMemo(() => {
    const completed = stationQueries
      .flatMap((q) => q.data?.lanes ?? [])
      .flatMap((lane) => lane.tickets)
      .filter((t) => {
        if (t.clientId !== user?.id) return false;
        const isDone = t.status === 'done';
        const alreadyRated = t.rating && t.rating.value > 0;
        return isDone && !alreadyRated;
      });
    return completed.find((t) => t.agentId) || null;
  }, [stationQueries, user?.id]);

  useEffect(() => {
    const newNotifications = new Set(notifiedRef.current);
    myTickets.forEach((ticket) => {
      const prev = previousStatusesRef.current.get(ticket.id);
      if (prev && prev !== 'called' && prev !== 'in_progress' && (ticket.status === 'called' || ticket.status === 'in_progress')) {
        newNotifications.add(ticket.id);
      }
    });
    if (newNotifications.size !== notifiedRef.current.size) {
      setNotifiedTicketIds(newNotifications);
    }
    const newMap = new Map<string, QueueTicket['status'] >();
    myTickets.forEach((t) => newMap.set(t.id, t.status));
    previousStatusesRef.current = newMap;
  }, [myTickets]);

  const dismissNotification = (ticketId: string) => {
    setNotifiedTicketIds((prev) => {
      const next = new Set(prev);
      next.delete(ticketId);
      return next;
    });
  };

  const handleRatingComplete = () => {
    queryClient.invalidateQueries({ queryKey: ['queue'] });
  };

  const invalidateAll = () => {
    stations.forEach((station) => {
      queryClient.invalidateQueries({ queryKey: ['queue', station._id] });
    });
  };

  useQueueSocket(
    stations.map((s) => s._id).join(','),
    SERVICE_TYPES,
    invalidateAll,
  );

  const cancelMutation = useMutation({
    mutationFn: cancelTicket,
    onSuccess: invalidateAll,
  });

  if (currentRatingTicket && currentRatingTicket.agentId) {
    return (
      <RatingCard
        key={currentRatingTicket.id}
        ticketId={currentRatingTicket.id}
        agentId={currentRatingTicket.agentId}
        onComplete={handleRatingComplete}
      />
    );
  }

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading your tickets...</p>;
  }

  if (error) {
    return <p className="text-sm text-[var(--danger)]">Could not load queue status.</p>;
  }

  if (myTickets.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No active tickets. Join a queue below to get started.
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {myTickets.map((ticket) => (
        <TicketCard
          key={ticket.id}
          ticket={ticket}
          isNotified={notifiedTicketIds.has(ticket.id)}
          onCancel={() => {
            cancelMutation.mutate(ticket.id);
            dismissNotification(ticket.id);
          }}
        />
      ))}
    </div>
  );
}
