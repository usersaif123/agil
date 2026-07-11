import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { joinQueue } from '@/services/queue';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  SERVICE_LABELS,
  SERVICE_TYPES,
  PAYMENT_LABELS,
  PAYMENT_METHODS,
  type ServiceType,
  type PaymentMethod,
} from '@/types/queue';

interface JoinQueueFormProps {
  stationId: string;
  onSuccess?: () => void;
}

export function JoinQueueForm({ stationId, onSuccess }: JoinQueueFormProps) {
  const [serviceType, setServiceType] = useState<ServiceType>('vidange');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('carte_agilis');
  const [eta, setEta] = useState('15');
  const [error, setError] = useState('');
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () =>
      joinQueue({
        stationId,
        serviceType,
        paymentMethod,
        estimatedArrivalMinutes: eta ? Number(eta) : undefined,
      }),
    onSuccess: () => {
      setError('');
      queryClient.invalidateQueries({ queryKey: ['queue', stationId] });
      onSuccess?.();
    },
    onError: (err: { response?: { data?: { message?: string | string[] } } }) => {
      const msg = err.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to join queue');
    },
  });

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="serviceType">Service</Label>
        <select
          id="serviceType"
          value={serviceType}
          onChange={(e) => setServiceType(e.target.value as ServiceType)}
          className="agil-select"
        >
          {SERVICE_TYPES.map((type) => (
            <option key={type} value={type}>
              {SERVICE_LABELS[type]}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="paymentMethod">Payment Method</Label>
        <select
          id="paymentMethod"
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
          className="agil-select"
        >
          {PAYMENT_METHODS.map((method) => (
            <option key={method} value={method}>
              {PAYMENT_LABELS[method]}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="eta">Estimated arrival (minutes)</Label>
        <Input
          id="eta"
          type="number"
          min={1}
          max={180}
          value={eta}
          onChange={(e) => setEta(e.target.value)}
          placeholder="e.g. 15"
        />
        <p className="text-xs text-muted-foreground">
          How long until you arrive at the station?
        </p>
      </div>
      <Button
        className="w-full"
        onClick={() => mutation.mutate()}
        disabled={mutation.isPending}
      >
        {mutation.isPending ? 'Joining...' : 'Join Queue'}
      </Button>
    </div>
  );
}
