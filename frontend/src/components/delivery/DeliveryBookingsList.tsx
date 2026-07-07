import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getDeliveries,
  cancelDelivery,
  updateDeliveryStatus,
} from '@/services/deliveries';
import { useDeliverySocket } from '@/hooks/useDeliverySocket';
import { cn } from '@/lib/utils';
import { type DeliveryBooking, type DeliveryStatus } from '@/types/delivery';
import { Trash2, CheckCircle, Navigation } from 'lucide-react';

interface DeliveryBookingsListProps {
  stationId: string;
}

function formatSlotDate(isoString: string) {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '—';
    const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    const dayName = days[d.getDay()];
    const dayNum = d.getDate();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${dayName} ${dayNum} • ${hours}:${minutes}`;
  } catch {
    return '—';
  }
}

function getStatusBadge(status: DeliveryStatus) {
  switch (status) {
    case 'completed':
      return (
        <span className="px-2.5 py-1 rounded bg-[#E8F8F0] text-[#2ECC71] text-[10px] font-bold tracking-wide uppercase">
          Completed
        </span>
      );
    case 'unloading':
      return (
        <span className="px-2.5 py-1 rounded bg-[#EBF5FB] text-[#2980B9] text-[10px] font-bold tracking-wide uppercase">
          In Progress
        </span>
      );
    case 'arrived':
      return (
        <span className="px-2.5 py-1 rounded bg-[#FEF9E7] text-[#F39C12] text-[10px] font-bold tracking-wide uppercase">
          Arrived
        </span>
      );
    case 'en_route':
      return (
        <span className="px-2.5 py-1 rounded bg-[#FBEEE6] text-[#E67E22] text-[10px] font-bold tracking-wide uppercase">
          En Route
        </span>
      );
    case 'cancelled':
      return (
        <span className="px-2.5 py-1 rounded bg-[#FDEDEC] text-[#E74C3C] text-[10px] font-bold tracking-wide uppercase">
          Cancelled
        </span>
      );
    case 'booked':
    default:
      return (
        <span className="px-2.5 py-1 rounded bg-[#F2F4F4] text-[#7F8C8D] text-[10px] font-bold tracking-wide uppercase">
          Confirmed
        </span>
      );
  }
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
      action: 'cancel' | 'en_route' | 'arrive' | 'unload' | 'complete';
    }) => {
      if (action === 'cancel') return cancelDelivery(id);
      let status: DeliveryStatus = 'en_route';
      if (action === 'arrive') status = 'arrived';
      if (action === 'unload') status = 'unloading';
      if (action === 'complete') status = 'completed';
      return updateDeliveryStatus(id, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deliveries'] });
    },
  });

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading deliveries...</p>;
  }

  if (error) {
    return <p className="text-sm text-destructive">Could not load deliveries.</p>;
  }

  const deliveries = data || [];

  // Find active unloading/arrived bookings to populate Bays status
  const bay1Booking = deliveries.find(d => d.bayNumber === 1 && ['unloading', 'arrived'].includes(d.status));
  const bay2Booking = deliveries.find(d => d.bayNumber === 2 && ['unloading', 'arrived'].includes(d.status));
  const bay3Booking = deliveries.find(d => d.bayNumber === 3 && ['unloading', 'arrived'].includes(d.status));

  return (
    <div className="space-y-8">
      {/* 1. Bays Status Section */}
      <div className="bg-[#1A1821]/30 border border-border/40 rounded-xl p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Bay 1 */}
          <div className={cn(
            "rounded-xl p-5 flex flex-col justify-between min-h-[110px] transition-all",
            bay1Booking ? "bay-card-busy" : "bay-card-free"
          )}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider">B-01</span>
              <span className={cn(
                "text-[10px] font-extrabold uppercase px-2 py-0.5 rounded",
                bay1Booking ? "bg-[#FEF102] text-[#241E20]" : "bg-[#E8F8F0] text-[#2ECC71]"
              )}>
                {bay1Booking ? 'BUSY' : 'FREE'}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-sm font-bold truncate">
                {bay1Booking ? `${bay1Booking.deliveryType === 'fuel' ? 'Premium 95' : 'Gasoil'}` : 'Empty Bay'}
              </p>
              <p className="text-[10px] opacity-75 truncate">
                {bay1Booking ? bay1Booking.truckPlate : 'Ready for delivery'}
              </p>
            </div>
          </div>

          {/* Bay 2 */}
          <div className={cn(
            "rounded-xl p-5 flex flex-col justify-between min-h-[110px] transition-all",
            bay2Booking ? "bay-card-busy" : "bay-card-free"
          )}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider">B-02</span>
              <span className={cn(
                "text-[10px] font-extrabold uppercase px-2 py-0.5 rounded",
                bay2Booking ? "bg-[#FEF102] text-[#241E20]" : "bg-[#E8F8F0] text-[#2ECC71]"
              )}>
                {bay2Booking ? 'BUSY' : 'FREE'}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-sm font-bold truncate">
                {bay2Booking ? 'Diesel/Gasoil' : 'Empty Bay'}
              </p>
              <p className="text-[10px] opacity-75 truncate">
                {bay2Booking ? bay2Booking.truckPlate : 'Ready for delivery'}
              </p>
            </div>
          </div>

          {/* Bay 3 */}
          <div className={cn(
            "rounded-xl p-5 flex flex-col justify-between min-h-[110px] transition-all",
            bay3Booking ? "bay-card-busy" : "bay-card-free"
          )}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider">B-03</span>
              <span className={cn(
                "text-[10px] font-extrabold uppercase px-2 py-0.5 rounded",
                bay3Booking ? "bg-[#FEF102] text-[#241E20]" : "bg-[#E8F8F0] text-[#2ECC71]"
              )}>
                {bay3Booking ? 'BUSY' : 'FREE'}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-sm font-bold truncate">
                {bay3Booking ? 'Lubricants' : 'Empty Bay'}
              </p>
              <p className="text-[10px] opacity-75 truncate">
                {bay3Booking ? bay3Booking.truckPlate : 'Ready for delivery'}
              </p>
            </div>
          </div>

          {/* Bay 4 (Maintenance) */}
          <div className="bay-card-down rounded-xl p-5 flex flex-col justify-between min-h-[110px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider">B-04</span>
              <span className="bg-[#FDEDEC] text-[#E74C3C] text-[10px] font-extrabold uppercase px-2 py-0.5 rounded">
                DOWN
              </span>
            </div>
            <div className="mt-4">
              <p className="text-sm font-bold">Maintenance</p>
              <p className="text-[10px] opacity-75">Out of service</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Table Section */}
      <div className="bg-[#1A1821]/30 border border-border/40 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-lg">Delivery schedule</h3>
          <span className="text-xs font-bold uppercase tracking-widest text-[#8F95A3]">THIS WEEK</span>
        </div>

        {deliveries.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4">No deliveries scheduled for this week.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="agil-table-th">Slot</th>
                  <th className="agil-table-th">Truck</th>
                  <th className="agil-table-th">Type</th>
                  <th className="agil-table-th">Bay</th>
                  <th className="agil-table-th">Status</th>
                  <th className="agil-table-th text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {deliveries.map((booking) => {
                  const isPast = ['completed', 'cancelled'].includes(booking.status);
                  return (
                    <tr key={booking.id} className="hover:bg-white/[0.01]">
                      <td className="agil-table-td font-semibold text-[#8F95A3]">
                        {formatSlotDate(booking.scheduledAt)}
                      </td>
                      <td className="agil-table-td font-bold text-foreground">
                        {booking.truckPlate}
                      </td>
                      <td className="agil-table-td capitalize">
                        {booking.deliveryType === 'fuel' ? 'Diesel/Petrol' : 'Lubricants'}
                      </td>
                      <td className="agil-table-td font-bold text-[#FEF102]">
                        {booking.bayNumber ? `B-0${booking.bayNumber}` : '—'}
                      </td>
                      <td className="agil-table-td">
                        {getStatusBadge(booking.status)}
                      </td>
                      <td className="agil-table-td text-right">
                        {!isPast && (
                          <div className="flex items-center justify-end gap-1.5">
                            {booking.status === 'booked' && (
                              <button
                                onClick={() => actionMutation.mutate({ id: booking.id, action: 'en_route' })}
                                disabled={actionMutation.isPending}
                                className="p-1.5 rounded hover:bg-white/5 text-[#E67E22] transition-colors"
                                title="Mark En Route"
                              >
                                <Navigation className="h-4 w-4" />
                              </button>
                            )}
                            {booking.status === 'en_route' && (
                              <button
                                onClick={() => actionMutation.mutate({ id: booking.id, action: 'arrive' })}
                                disabled={actionMutation.isPending}
                                className="p-1.5 rounded hover:bg-white/5 text-[#F39C12] transition-colors"
                                title="Mark Arrived"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </button>
                            )}
                            {booking.status === 'arrived' && (
                              <button
                                onClick={() => actionMutation.mutate({ id: booking.id, action: 'unload' })}
                                disabled={actionMutation.isPending}
                                className="p-1.5 rounded hover:bg-white/5 text-[#2980B9] transition-colors"
                                title="Start Unloading"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </button>
                            )}
                            {booking.status === 'unloading' && (
                              <button
                                onClick={() => actionMutation.mutate({ id: booking.id, action: 'complete' })}
                                disabled={actionMutation.isPending}
                                className="p-1.5 rounded hover:bg-white/5 text-[#2ECC71] transition-colors"
                                title="Mark Completed"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </button>
                            )}
                            <button
                              onClick={() => actionMutation.mutate({ id: booking.id, action: 'cancel' })}
                              disabled={actionMutation.isPending}
                              className="p-1.5 rounded hover:bg-white/5 text-[#E74C3C] transition-colors"
                              title="Cancel Delivery"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                        {isPast && <span className="text-xs text-muted-foreground">—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
