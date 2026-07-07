import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createDelivery } from '@/services/deliveries';
import { Button } from '@/components/ui/button';
import type { TruckType } from '@/types/delivery';
import { TRUCK_TYPE_LABELS } from '@/types/delivery';

interface DeliveryBookingFormProps {
  stationId: string;
  onSuccess?: () => void;
}

export function DeliveryBookingForm({ stationId, onSuccess }: DeliveryBookingFormProps) {
  const [form, setForm] = useState({
    scheduledAt: '',
    estimatedDurationMinutes: '60',
    deliveryType: 'fuel' as TruckType,
    truckPlate: '',
    driverName: '',
    driverPhone: '',
  });
  const [error, setError] = useState('');
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () =>
      createDelivery({
        stationId,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        estimatedDurationMinutes: Number(form.estimatedDurationMinutes),
        deliveryType: form.deliveryType,
        truckPlate: form.truckPlate,
        driverName: form.driverName,
        driverPhone: form.driverPhone,
      }),
    onSuccess: () => {
      setError('');
      setForm({
        scheduledAt: '',
        estimatedDurationMinutes: '60',
        deliveryType: 'fuel' as TruckType,
        truckPlate: '',
        driverName: '',
        driverPhone: '',
      });
      queryClient.invalidateQueries({ queryKey: ['deliveries'] });
      onSuccess?.();
    },
    onError: (err: { response?: { data?: { message?: string | string[] } } }) => {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Booking failed');
    },
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      {error && (
        <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive border border-destructive/20">
          {error}
        </div>
      )}
      <div>
        <label htmlFor="scheduledAt" className="agil-label">Delivery date & time</label>
        <input
          id="scheduledAt"
          type="datetime-local"
          value={form.scheduledAt}
          onChange={handleChange}
          required
          className="agil-input"
        />
      </div>
      
      <div className="grid gap-4 grid-cols-2">
        <div>
          <label htmlFor="estimatedDurationMinutes" className="agil-label">Slot duration (min)</label>
          <input
            id="estimatedDurationMinutes"
            type="number"
            min={15}
            max={240}
            value={form.estimatedDurationMinutes}
            onChange={handleChange}
            required
            className="agil-input"
          />
        </div>
        <div>
          <label htmlFor="deliveryType" className="agil-label">Delivery type</label>
          <select
            id="deliveryType"
            value={form.deliveryType}
            onChange={handleChange}
            className="agil-select"
          >
            {(Object.keys(TRUCK_TYPE_LABELS) as TruckType[]).map((type) => (
              <option key={type} value={type}>
                {TRUCK_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="truckPlate" className="agil-label">Truck plate</label>
        <input
          id="truckPlate"
          value={form.truckPlate}
          onChange={handleChange}
          placeholder="TN 1234 ABC"
          required
          className="agil-input"
        />
      </div>

      <div className="grid gap-4 grid-cols-2">
        <div>
          <label htmlFor="driverName" className="agil-label">Driver name</label>
          <input
            id="driverName"
            value={form.driverName}
            onChange={handleChange}
            placeholder="Driver Name"
            required
            className="agil-input"
          />
        </div>
        <div>
          <label htmlFor="driverPhone" className="agil-label">Driver phone</label>
          <input
            id="driverPhone"
            type="tel"
            value={form.driverPhone}
            onChange={handleChange}
            placeholder="Driver Phone"
            required
            className="agil-input"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={mutation.isPending}
        className="w-full bg-[#FEF102] text-[#241E20] hover:bg-[#E2D602] disabled:opacity-50 font-bold h-12 rounded-lg transition-all tracking-wide text-sm mt-2"
      >
        {mutation.isPending ? 'Booking...' : 'Book delivery slot'}
      </button>
    </form>
  );
}
