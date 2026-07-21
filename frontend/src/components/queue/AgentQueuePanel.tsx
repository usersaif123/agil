import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getStationQueues, callTicket, completeTicket, declineTicket } from '@/services/queue';
import { useAgentSocket } from '@/hooks/useAgentSocket';
import { Button } from '@/components/ui/button';
import { PhoneCall, CheckCircle, XCircle, Bell, Users, Clock, UserX } from 'lucide-react';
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

  const declineMutation = useMutation({
    mutationFn: declineTicket,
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
    <div className="space-y-5">
      {hasNewTicket && (
        <div className="flex items-center justify-between rounded-lg border border-primary/40 bg-[color-mix(in_srgb,var(--agil-yellow)_12%,transparent)] p-4 shadow-[var(--shadow-glow)]">
          <div className="flex items-center gap-3 text-sm font-semibold text-primary">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15">
              <Bell className="h-4 w-4" />
            </span>
            New ticket received — a client joined the queue
          </div>
          <Button variant="ghost" size="sm" onClick={dismissNotification} className="text-primary hover:text-primary">
            Dismiss
          </Button>
        </div>
      )}

      {currentServing && (
        <div className="agil-card overflow-hidden border-primary/50 bg-[color-mix(in_srgb,var(--agil-yellow)_8%,var(--bg-surface))] p-0 shadow-[var(--shadow-glow)]">
          <div className="border-b border-primary/20 bg-[color-mix(in_srgb,var(--agil-yellow)_10%,transparent)] px-5 py-3">
            <p className="kpi-label">Currently Serving</p>
          </div>
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <p className="font-display text-4xl font-bold tracking-tight text-primary sm:text-5xl">
                {currentServing.ticketNumber}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/60 px-2.5 py-1">
                  {SERVICE_LABELS[currentServing.serviceType]}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/60 px-2.5 py-1">
                  {PAYMENT_LABELS[currentServing.paymentMethod ?? 'carte_agilis']}
                </span>
                {currentServing.counterNumber && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-primary">
                    Counter #{currentServing.counterNumber}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="destructive"
                size="lg"
                onClick={() => declineMutation.mutate(currentServing.id)}
                disabled={declineMutation.isPending}
                className="sm:w-32"
              >
                <XCircle className="h-4 w-4" /> Decline
              </Button>
              <Button
                variant="hero"
                size="lg"
                onClick={() => completeMutation.mutate(currentServing.id)}
                disabled={completeMutation.isPending}
                className="sm:w-40"
              >
                <CheckCircle className="h-4 w-4" /> Finish
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="agil-card overflow-hidden p-0">
        <div className="border-b border-border px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <p className="kpi-label">Waiting Queue</p>
            </div>
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-xs font-bold text-muted-foreground">
              {sortedWaiting.length}
            </span>
          </div>
        </div>
        {sortedWaiting.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 p-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary/60 text-muted-foreground">
              <UserX className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">No tickets waiting</p>
            <p className="text-xs text-muted-foreground">New bookings will appear here automatically</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {sortedWaiting.map((ticket) => (
              <div
                key={ticket.id}
                className="flex items-center justify-between px-5 py-4 transition-colors motion-safe:hover:bg-secondary/40"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary/80 text-sm font-bold text-muted-foreground">
                    #{ticket.position}
                  </span>
                  <div className="space-y-1">
                    <p className="font-display text-lg font-bold tracking-tight text-foreground">
                      {ticket.ticketNumber}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span className="rounded-full bg-secondary/60 px-2 py-0.5">
                        {SERVICE_LABELS[ticket.serviceType]}
                      </span>
                      <span className="rounded-full bg-secondary/60 px-2 py-0.5">
                        {PAYMENT_LABELS[ticket.paymentMethod ?? 'carte_agilis']}
                      </span>
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        ~{ticket.estimatedWaitMinutes} min
                      </span>
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => callMutation.mutate(ticket.id)}
                  disabled={callMutation.isPending || !!currentServing}
                  className="shrink-0"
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
