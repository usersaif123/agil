import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getStationQueues, callTicket, completeTicket } from '@/services/queue';
import { useQueueSocket } from '@/hooks/useQueueSocket';
import { Button } from '@/components/ui/button';
import { PhoneCall, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  SERVICE_LABELS,
  SERVICE_TYPES,
  type QueueLane,
  type QueueTicket,
} from '@/types/queue';

interface ManagerQueueLanesProps {
  stationId: string;
}

function loyaltyLabel(tier?: string) {
  if (!tier || tier === 'standard') return 'Standard';
  return tier.charAt(0).toUpperCase() + tier.slice(1);
}

function LaneCard({
  lane,
  onCall,
  onComplete,
  isPending,
}: {
  lane: QueueLane;
  onCall: (ticketId: string) => void;
  onComplete: (ticketId: string) => void;
  isPending: boolean;
}) {
  const waiting = lane.tickets.filter((t) => t.status === 'waiting');
  const serving = lane.tickets.find(
    (t) => t.status === 'called' || t.status === 'in_progress',
  );

  return (
    <div className="agil-card p-4">
      <p className="kpi-label">{SERVICE_LABELS[lane.serviceType]}</p>
      <div className="mt-3 rounded-sm border border-border bg-[var(--bg-primary)] p-4 text-center">
        <p className="kpi-label">Serving</p>
        <p className="mt-1 font-display text-3xl font-bold text-primary">
          {lane.currentlyServing ?? serving?.ticketNumber ?? '—'}
        </p>
      </div>
      <div className="mt-3 space-y-2">
        {waiting.length === 0 ? (
          <p className="py-2 text-center text-xs text-muted-foreground">Queue empty</p>
        ) : (
          waiting.map((q: QueueTicket) => {
            const isVip = q.client?.loyaltyTier === 'vip' || q.client?.loyaltyTier === 'gold';
            return (
              <div
                key={q.id}
                className={cn(
                  'flex items-center justify-between rounded-sm border px-3 py-2 text-xs',
                  isVip
                    ? 'border-primary/40 bg-[color-mix(in_srgb,var(--agil-yellow)_8%,transparent)]'
                    : 'border-border bg-secondary/50',
                )}
              >
                <span className="font-semibold text-foreground">{q.ticketNumber}</span>
                <span className={isVip ? 'font-semibold text-primary' : 'text-muted-foreground'}>
                  {loyaltyLabel(q.client?.loyaltyTier)}
                </span>
                <span className="text-muted-foreground">~{q.estimatedWaitMinutes} min</span>
              </div>
            );
          })
        )}
      </div>
      <div className="mt-3 flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          disabled={isPending || waiting.length === 0}
          onClick={() => {
            const next = [...waiting].sort((a, b) => a.priority - b.priority)[0];
            if (next) onCall(next.id);
          }}
        >
          <PhoneCall className="h-3.5 w-3.5" /> Call next
        </Button>
        {serving && (
          <Button
            variant="hero"
            size="sm"
            className="flex-1"
            disabled={isPending}
            onClick={() => onComplete(serving.id)}
          >
            <CheckCircle className="h-3.5 w-3.5" /> Done
          </Button>
        )}
      </div>
    </div>
  );
}

export function ManagerQueueLanes({ stationId }: ManagerQueueLanesProps) {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['queue', stationId],
    queryFn: () => getStationQueues(stationId),
    enabled: !!stationId,
  });

  useQueueSocket(stationId, SERVICE_TYPES, () => {
    queryClient.invalidateQueries({ queryKey: ['queue', stationId] });
  });

  const actionMutation = useMutation({
    mutationFn: async ({
      action,
      ticketId,
    }: {
      action: 'call' | 'complete';
      ticketId: string;
    }) => (action === 'call' ? callTicket(ticketId) : completeTicket(ticketId)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue', stationId] });
    },
  });

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading live queues...</p>;
  }

  if (error || !data) {
    return <p className="text-sm text-[var(--danger)]">Could not load queue data.</p>;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {data.lanes.map((lane) => (
        <LaneCard
          key={lane.serviceType}
          lane={lane}
          isPending={actionMutation.isPending}
          onCall={(id) => actionMutation.mutate({ action: 'call', ticketId: id })}
          onComplete={(id) => actionMutation.mutate({ action: 'complete', ticketId: id })}
        />
      ))}
    </div>
  );
}
