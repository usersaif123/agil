import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getStationQueues, cancelTicket } from '@/services/queue';
import { useQueueSocket } from '@/hooks/useQueueSocket';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  SERVICE_LABELS,
  SERVICE_TYPES,
  type QueueTicket,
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
  stationId: string;
}

function TicketCard({ ticket, onCancel }: { ticket: QueueTicket; onCancel: () => void }) {
  const isCalled = ticket.status === 'called' || ticket.status === 'in_progress';
  const isWaiting = ticket.status === 'waiting';

  return (
    <div
      className={cn(
        'agil-card p-5',
        isCalled && 'border-primary/50 shadow-glow',
      )}
    >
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
          Your turn — please proceed to the bay!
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

export function ClientQueuePanel({ stationId }: ClientQueuePanelProps) {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['queue', stationId],
    queryFn: () => getStationQueues(stationId),
    enabled: !!stationId,
  });

  useQueueSocket(stationId, SERVICE_TYPES, () => {
    queryClient.invalidateQueries({ queryKey: ['queue', stationId] });
  });

  const cancelMutation = useMutation({
    mutationFn: cancelTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue', stationId] });
    },
  });

  const myTickets =
    data?.lanes.flatMap((lane) => lane.tickets).filter(
      (t) => t.clientId === user?.id && ACTIVE_STATUSES.includes(t.status),
    ) ?? [];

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
          onCancel={() => cancelMutation.mutate(ticket.id)}
        />
      ))}
    </div>
  );
}
