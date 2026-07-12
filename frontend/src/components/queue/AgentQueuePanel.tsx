import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getStationQueues, callTicket, completeTicket } from '@/services/queue';
import { useAgentSocket } from '@/hooks/useAgentSocket';
import { Button } from '@/components/ui/button';
import { PhoneCall, CheckCircle, Bell } from 'lucide-react';
import {
  SERVICE_LABELS,
  PAYMENT_LABELS,
  type QueueLane,
} from '@/types/queue';

interface AgentQueuePanelProps {
  stationId: string;
}

export function AgentQueuePanel({ stationId }: AgentQueuePanelProps) {
  const queryClient = useQueryClient();
  const [hasNewTicket, setHasNewTicket] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['queue', stationId],
    queryFn: () => getStationQueues(stationId),
    enabled: !!stationId,
  });

  useAgentSocket(
    stationId,
    () => {
      setHasNewTicket(true);
      queryClient.invalidateQueries({ queryKey: ['queue', stationId] });
    },
    () => {
      queryClient.invalidateQueries({ queryKey: ['queue', stationId] });
    },
  );

  const callMutation = useMutation({
    mutationFn: callTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue', stationId] });
    },
  });

  const completeMutation = useMutation({
    mutationFn: completeTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue', stationId] });
    },
  });

  const allLanes = data?.lanes ?? [];
  const allWaiting = allLanes.flatMap((lane: QueueLane) =>
    lane.tickets.filter((t) => t.status === 'waiting'),
  );
  const serving = allLanes.flatMap((lane: QueueLane) =>
    lane.tickets.filter((t) => t.status === 'called' || t.status === 'in_progress'),
  );

  const sortedWaiting = [...allWaiting].sort((a, b) => a.priority - b.priority || a.position - b.position);
  const currentServing = serving[0];

  const dismissNotification = () => setHasNewTicket(false);

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading queue...</p>;
  }

  if (error) {
    return <p className="text-sm text-[var(--danger)]">Could not load queue.</p>;
  }

  return (
    <div className="space-y-4">
      {hasNewTicket && (
        <div className="flex items-center justify-between rounded-md border border-primary/30 bg-[color-mix(in_srgb,var(--agil-yellow)_10%,transparent)] p-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Bell className="h-4 w-4" />
            New ticket received!
          </div>
          <Button variant="ghost" size="sm" onClick={dismissNotification}>
            Dismiss
          </Button>
        </div>
      )}

      {currentServing && (
        <div className="agil-card border-primary/40 bg-[color-mix(in_srgb,var(--agil-yellow)_8%,transparent)] p-5">
          <p className="kpi-label">Currently Serving</p>
          <div className="mt-3 flex items-center justify-between">
            <div>
              <p className="font-display text-3xl font-bold text-primary">
                {currentServing.ticketNumber}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {SERVICE_LABELS[currentServing.serviceType]} • {PAYMENT_LABELS[currentServing.paymentMethod ?? 'carte_agilis']}
              </p>
            </div>
            <Button
              variant="hero"
              size="sm"
              onClick={() => completeMutation.mutate(currentServing.id)}
              disabled={completeMutation.isPending}
            >
              <CheckCircle className="h-4 w-4" /> Finish
            </Button>
          </div>
        </div>
      )}

      <div className="agil-card p-5">
        <p className="kpi-label">Waiting Queue</p>
        {sortedWaiting.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No tickets waiting</p>
        ) : (
          <div className="mt-3 space-y-2">
            {sortedWaiting.map((ticket) => (
              <div
                key={ticket.id}
                className="flex items-center justify-between rounded-md border border-border bg-secondary/30 px-4 py-3"
              >
                <div>
                  <p className="font-semibold text-foreground">{ticket.ticketNumber}</p>
                  <p className="text-xs text-muted-foreground">
                    {SERVICE_LABELS[ticket.serviceType]} • Pos #{ticket.position} • ~{ticket.estimatedWaitMinutes} min
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => callMutation.mutate(ticket.id)}
                  disabled={callMutation.isPending || !!currentServing}
                >
                  <PhoneCall className="h-4 w-4" /> Call
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
