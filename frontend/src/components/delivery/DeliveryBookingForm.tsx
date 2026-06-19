import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createDelivery } from '@/services/deliveries';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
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
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      {error && (
        <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="scheduledAt">Delivery date & time</Label>
        <Input
          id="scheduledAt"
          type="datetime-local"
          value={form.scheduledAt}
          onChange={handleChange}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="estimatedDurationMinutes">Slot duration (minutes)</Label>
        <Input
          id="estimatedDurationMinutes"
          type="number"
          min={15}
          max={240}
          value={form.estimatedDurationMinutes}
          onChange={handleChange}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="deliveryType">Delivery type</Label>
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
      <div className="space-y-2">
        <Label htmlFor="truckPlate">Truck plate</Label>
        <Input id="truckPlate" value={form.truckPlate} onChange={handleChange} required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="driverName">Driver name</Label>
          <Input id="driverName" value={form.driverName} onChange={handleChange} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="driverPhone">Driver phone</Label>
          <Input id="driverPhone" type="tel" value={form.driverPhone} onChange={handleChange} required />
        </div>
      </div>
      <Button type="submit" className="w-full" disabled={mutation.isPending}>
        {mutation.isPending ? 'Booking...' : 'Book delivery slot'}
      </Button>
    </form>
  );
}
