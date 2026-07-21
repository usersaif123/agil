import { useQuery } from '@tanstack/react-query';
import { getStationQueues } from '@/services/queue';
import { useAgentSocket } from '@/hooks/useAgentSocket';
import { useQueryClient } from '@tanstack/react-query';
import { SERVICE_LABELS, PAYMENT_LABELS, type PaymentMethod, type QueueTicket } from '@/types/queue';
import { CheckCircle, UserX, Clock, Star } from 'lucide-react';

interface AgentTicketHistoryProps {
  stationId: string;
}

function formatPayment(method: PaymentMethod | undefined): string {
  return PAYMENT_LABELS[method ?? 'carte_agilis'];
}

export function AgentTicketHistory({ stationId }: AgentTicketHistoryProps) {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['queue', stationId],
    queryFn: () => getStationQueues(stationId),
    enabled: !!stationId,
  });

  useAgentSocket(
    stationId,
    () => {
      queryClient.invalidateQueries({ queryKey: ['queue', stationId] });
    },
    () => {
      queryClient.invalidateQueries({ queryKey: ['queue', stationId] });
    },
  );

  const allLanes = data?.lanes ?? [];
  const completedTickets = allLanes
    .flatMap((lane) => (lane as { tickets: QueueTicket[] }).tickets)
    .filter((t: QueueTicket) => t.status === 'done' || t.status === 'no_show')
    .sort((a: QueueTicket, b: QueueTicket) => {
      const aDate = a.calledAt ? new Date(a.calledAt).getTime() : 0;
      const bDate = b.calledAt ? new Date(b.calledAt).getTime() : 0;
      return bDate - aDate;
    });

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading history...</p>;
  }

  if (completedTickets.length === 0) {
    return (
      <div className="agil-card p-8 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-secondary/60 text-muted-foreground">
          <Clock className="h-5 w-5" />
        </div>
        <p className="text-sm font-medium text-muted-foreground">No completed tickets yet</p>
        <p className="mt-1 text-xs text-muted-foreground">Finished tickets will appear here</p>
      </div>
    );
  }

  return (
    <div className="agil-card overflow-hidden p-0">
      <div className="border-b border-border px-5 py-4">
        <p className="kpi-label">Ticket History</p>
      </div>
      <div className="divide-y divide-border">
        {completedTickets.map((ticket) => (
          <div
            key={ticket.id}
            className="px-5 py-4 transition-colors motion-safe:hover:bg-secondary/40"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  ticket.status === 'done'
                    ? 'bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-[var(--success)]'
                    : 'bg-[color-mix(in_srgb,var(--muted-foreground)_15%,transparent)] text-muted-foreground'
                }`}>
                  {ticket.status === 'done' ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <UserX className="h-5 w-5" />
                  )}
                </div>
                <div className="space-y-1">
                  <p className="font-display text-base font-bold tracking-tight text-foreground">
                    {ticket.ticketNumber}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="rounded-full bg-secondary/60 px-2 py-0.5">
                      {SERVICE_LABELS[ticket.serviceType]}
                    </span>
                    <span className="rounded-full bg-secondary/60 px-2 py-0.5">
                      {formatPayment(ticket.paymentMethod)}
                    </span>
                    {ticket.counterNumber && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">
                        Counter #{ticket.counterNumber}
                      </span>
                    )}
                  </div>
                  {ticket.calledAt && (
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      Called at {new Date(ticket.calledAt).toLocaleTimeString('fr-TN', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                  {ticket.rating && (
                    <div className="flex items-center gap-1">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-3 w-3 ${
                              star <= ticket.rating!.value
                                ? 'fill-[var(--agil-yellow)] text-[var(--agil-yellow)]'
                                : 'fill-none text-muted-foreground'
                            }`}
                          />
                        ))}
                      </div>
                      {ticket.rating.comment && (
                        <span className="text-xs text-muted-foreground">— {ticket.rating.comment}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${
                ticket.status === 'done'
                  ? 'bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-[var(--success)]'
                  : 'bg-[color-mix(in_srgb,var(--muted-foreground)_15%,transparent)] text-muted-foreground'
              }`}>
                {ticket.status === 'done' ? 'Completed' : 'No-show'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
