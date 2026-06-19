import { createFileRoute, redirect } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/useAuthStore';
import { getStations } from '@/services/stations';
import { SiteShell } from '@/components/site/SiteShell';
import { DeliveryBookingForm } from '@/components/delivery/DeliveryBookingForm';
import { DeliveryBookingsList } from '@/components/delivery/DeliveryBookingsList';

export const Route = createFileRoute('/supplier/deliveries')({
  beforeLoad: () => {
    const user = useAuthStore.getState().user;
    if (!user) {
      throw redirect({ to: '/auth/login' });
    }
    if (user.role !== 'supplier') {
      throw redirect({ to: '/dashboard' });
    }
  },
  head: () => ({
    meta: [{ title: 'Delivery booking — Agil Smart Station' }],
  }),
  component: SupplierDeliveriesPage,
});

function SupplierDeliveriesPage() {
  const { data: stations, isLoading } = useQuery({
    queryKey: ['stations'],
    queryFn: getStations,
  });
  const station = stations?.[0];
  const stationId = station?._id;

  return (
    <SiteShell>
      <section className="border-b border-border bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
          <p className="kpi-label">Fournisseur</p>
          <h1 className="mt-2 font-display text-3xl font-bold">Delivery slot booking</h1>
          <p className="mt-2 text-muted-foreground">
            Reserve a delivery bay at {station?.name ?? 'your station'} for fuel tanker
            or goods truck deliveries.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 lg:px-8">
        {stationId && (
          <div>
            <h2 className="font-display text-lg font-semibold">Your bookings</h2>
            <div className="mt-4">
              <DeliveryBookingsList stationId={stationId} />
            </div>
          </div>
        )}

        <div className="agil-card max-w-lg p-6">
          <h2 className="font-display font-semibold">Book a new slot</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick a time window — we assign the first available bay (no double-booking).
          </p>
          {isLoading || !stationId ? (
            <p className="mt-4 text-sm text-muted-foreground">Loading station...</p>
          ) : (
            <div className="mt-4">
              <DeliveryBookingForm stationId={stationId} />
            </div>
          )}
        </div>
      </div>
    </SiteShell>
  );
}
