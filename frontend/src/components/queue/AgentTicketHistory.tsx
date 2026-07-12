import { useQuery } from '@tanstack/react-query';
import { getStationQueues } from '@/services/queue';
import { useAgentSocket } from '@/hooks/useAgentSocket';
import { useQueryClient } from '@tanstack/react-query';
import { SERVICE_LABELS, PAYMENT_LABELS, type PaymentMethod, type QueueTicket } from '@/types/queue';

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
      <p className="text-sm text-muted-foreground">
        No completed tickets yet.
      </p>
    );
  }

  return (
    <div className="agil-card p-5">
      <p className="kpi-label">Ticket History</p>
      <div className="mt-3 space-y-2">
        {completedTickets.map((ticket) => (
          <div
            key={ticket.id}
            className="flex items-center justify-between rounded-md border border-border bg-secondary/20 px-4 py-3"
          >
            <div>
              <p className="font-semibold text-foreground">{ticket.ticketNumber}</p>
              <p className="text-xs text-muted-foreground">
                {SERVICE_LABELS[ticket.serviceType]} • {formatPayment(ticket.paymentMethod)}
              </p>
              {ticket.calledAt && (
                <p className="text-xs text-muted-foreground">
                  Called at {new Date(ticket.calledAt).toLocaleTimeString('fr-TN', { hour: '2-digit', minute: '2-digit' })}
                </p>
              )}
            </div>
            <span className={`
              rounded-full px-2 py-1 text-xs font-bold uppercase
              ${ticket.status === 'done' ? 'bg-success/15 text-success' : 'bg-muted-foreground/15 text-muted-foreground'}
            `}>
              {ticket.status === 'done' ? 'Completed' : 'No-show'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
