import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getDeliveries,
  cancelDelivery,
  updateDeliveryStatus,
} from '@/services/deliveries';
import { useDeliverySocket } from '@/hooks/useDeliverySocket';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  DELIVERY_STATUS_LABELS,
  TRUCK_TYPE_LABELS,
  type DeliveryBooking,
  type DeliveryStatus,
} from '@/types/delivery';

interface DeliveryBookingsListProps {
  stationId: string;
}

const STEPPER_STEPS = [
  { key: 'en_route', label: 'En route' },
  { key: 'arrived', label: 'Arrivé' },
  { key: 'unloading', label: 'Dépotage en cours' },
  { key: 'completed', label: 'Terminé' },
] as const;

const STATUS_ORDER: DeliveryStatus[] = [
  'booked',
  'en_route',
  'arrived',
  'unloading',
  'completed',
];

function stepIndex(status: DeliveryStatus) {
  if (status === 'booked') return -1;
  if (status === 'cancelled') return -1;
  return STATUS_ORDER.indexOf(status) - 1; // en_route = 0
}

function statusBadgeClass(status: DeliveryStatus) {
  switch (status) {
    case 'booked':
      return 'badge-booked';
    case 'en_route':
      return 'badge-en-route';
    case 'arrived':
      return 'badge-arrived';
    case 'unloading':
      return 'badge-unloading';
    case 'completed':
      return 'badge-completed';
    case 'cancelled':
      return 'badge-cancelled';
    default:
      return 'badge-booked';
  }
}

function DeliveryStatusStepper({ status }: { status: DeliveryStatus }) {
  if (status === 'cancelled') {
    return (
      <p className="mt-4 text-xs text-[var(--danger)]">
        Delivery cancelled — stepper not applicable.
      </p>
    );
  }

  const current = stepIndex(status);

  return (
    <div className="delivery-stepper" aria-label="Delivery progress">
      {STEPPER_STEPS.map((step, i) => {
        const isComplete = current > i;
        const isActive = current === i;
        const showLine = i < STEPPER_STEPS.length - 1;

        return (
          <div key={step.key} className="contents">
            <div className="delivery-step">
              <div
                className={cn(
                  'delivery-step-dot',
                  isComplete && 'complete',
                  isActive && 'active',
                )}
              />
              <span
                className={cn(
                  'delivery-step-label',
                  isComplete && 'complete',
                  isActive && 'active',
                )}
              >
                {step.label}
              </span>
            </div>
            {showLine && (
              <div
                className={cn('delivery-step-line', isComplete && 'complete')}
                aria-hidden
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString();
}

function DeliveryCard({
  booking,
  onCancel,
  onMarkEnRoute,
  isPending,
}: {
  booking: DeliveryBooking;
  onCancel: () => void;
  onMarkEnRoute: () => void;
  isPending: boolean;
}) {
  const canCancel = ['booked', 'en_route'].includes(booking.status);
  const canMarkEnRoute = booking.status === 'booked';

  return (
    <div className="agil-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="kpi-label">
            Bay {booking.bayNumber} · {TRUCK_TYPE_LABELS[booking.deliveryType]}
          </p>
          <p className="mt-1 font-display text-lg font-bold text-foreground">
            {booking.truckPlate}
          </p>
          <p className="text-sm text-muted-foreground">
            {booking.driverName} · {booking.driverPhone}
          </p>
        </div>
        <span className={statusBadgeClass(booking.status)}>
          {DELIVERY_STATUS_LABELS[booking.status]}
        </span>
      </div>

      <DeliveryStatusStepper status={booking.status} />

      <dl className="mt-4 grid gap-1 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Scheduled</dt>
          <dd className="text-right">{formatDate(booking.scheduledAt)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Until</dt>
          <dd className="text-right">{formatDate(booking.scheduledEnd)}</dd>
        </div>
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        {canMarkEnRoute && (
          <Button size="sm" variant="outline" disabled={isPending} onClick={onMarkEnRoute}>
            Mark en route
          </Button>
        )}
        {canCancel && (
          <Button size="sm" variant="destructive" disabled={isPending} onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}

export function DeliveryBookingsList({ stationId }: DeliveryBookingsListProps) {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['deliveries'],
    queryFn: () => getDeliveries(),
  });

  useDeliverySocket(stationId, () => {
    queryClient.invalidateQueries({ queryKey: ['deliveries'] });
  });

  const actionMutation = useMutation({
    mutationFn: async ({
      id,
      action,
    }: {
      id: string;
      action: 'cancel' | 'en_route';
    }) => {
      if (action === 'cancel') return cancelDelivery(id);
      return updateDeliveryStatus(id, 'en_route' as DeliveryStatus);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deliveries'] });
    },
  });

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading bookings...</p>;
  }

  if (error) {
    return <p className="text-sm text-[var(--danger)]">Could not load deliveries.</p>;
  }

  const active =
    data?.filter((d) => !['completed', 'cancelled'].includes(d.status)) ?? [];
  const past =
    data?.filter((d) => ['completed', 'cancelled'].includes(d.status)) ?? [];

  if (!data?.length) {
    return (
      <p className="text-sm text-muted-foreground">
        No delivery bookings yet. Book your first slot below.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {active.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-display text-sm font-semibold">Active deliveries</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {active.map((booking) => (
              <DeliveryCard
                key={booking.id}
                booking={booking}
                isPending={actionMutation.isPending}
                onCancel={() => actionMutation.mutate({ id: booking.id, action: 'cancel' })}
                onMarkEnRoute={() =>
                  actionMutation.mutate({ id: booking.id, action: 'en_route' })
                }
              />
            ))}
          </div>
        </div>
      )}
      {past.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-display text-sm font-semibold text-muted-foreground">History</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {past.map((booking) => (
              <DeliveryCard
                key={booking.id}
                booking={booking}
                isPending={false}
                onCancel={() => {}}
                onMarkEnRoute={() => {}}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
