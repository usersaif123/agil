import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { getStations } from '../../services/stations';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Logo } from '@/components/site/Logo';

export const Route = createFileRoute('/auth/register')({
  component: RegisterComponent,
});

function RegisterComponent() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
    role: 'client',
    stationId: '',
    counterNumber: '',
  });
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();

  const { data: stations } = useQuery({
    queryKey: ['stations'],
    queryFn: getStations,
  });

  const isAgent = formData.role === 'agent_guichet';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/register/send-otp', { phone: formData.phone });
      setStep('otp');
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Unable to send SMS code';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCodeAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/register/verify-otp', { phone: formData.phone, code });
      const payload = isAgent
        ? {
            ...formData,
            stationId: formData.stationId || undefined,
            counterNumber: formData.counterNumber || undefined,
          }
        : {
            ...formData,
            stationId: undefined,
            counterNumber: undefined,
          };
      const response = await api.post('/auth/register', payload);
      const { user, accessToken, refreshToken } = response.data;

      setAuth(user, accessToken, refreshToken);

      if (user.role === 'superadmin') {
        navigate({ to: '/admin/analytics' });
      } else if (user.role === 'supplier') {
        navigate({ to: '/supplier/deliveries' });
      } else {
        navigate({ to: '/dashboard' });
      }
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Registration failed';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="flex flex-col items-center text-center">
          <Logo size="lg" className="justify-center" />
          <h1 className="mt-8 font-display text-2xl font-bold tracking-tight text-foreground">
            Create an account
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {step === 'form' ? 'Create your account and verify it with SMS' : 'Enter the SMS code received on your phone'}
          </p>
        </div>

        <form onSubmit={step === 'form' ? handleSendCode : handleVerifyCodeAndRegister} className="space-y-4">
          {error && (
            <div className="rounded-sm border border-[color-mix(in_srgb,var(--danger)_35%,transparent)] bg-[color-mix(in_srgb,var(--danger)_12%,transparent)] p-3 text-sm text-[var(--danger)]">
              {error}
            </div>
          )}
          {step === 'form' ? (
            <>
              <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
              <div className="space-y-2">
                <Label htmlFor="role">Account type</Label>
                <select
                  id="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="agil-select"
                >
                  <option value="client">Client</option>
                  <option value="supplier">Fournisseur (Supplier)</option>
                  <option value="agent_guichet">Agent Guichet</option>
                </select>
              </div>
              {isAgent && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="stationId">Station</Label>
                    <select
                      id="stationId"
                      value={formData.stationId}
                      onChange={handleChange}
                      className="agil-select"
                      required={isAgent}
                    >
                      <option value="">Select a station</option>
                      {stations?.map((station) => (
                        <option key={station._id} value={station._id}>
                          {station.name} — {station.address}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="counterNumber">Counter Number</Label>
                    <Input
                      id="counterNumber"
                      value={formData.counterNumber}
                      onChange={handleChange}
                      placeholder="e.g. 1"
                      required={isAgent}
                    />
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="code">SMS code</Label>
              <Input
                id="code"
                type="text"
                inputMode="numeric"
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </div>
          )}

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? (step === 'form' ? 'Sending code...' : 'Verifying and creating account...') : (step === 'form' ? 'Send SMS code' : 'Verify code and create account')}
          </Button>
        </form>

        <div className="text-center text-sm">
          <p className="text-muted-foreground">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => navigate({ to: '/auth/login' })}
              className="font-semibold text-primary hover:underline"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
