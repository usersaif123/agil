import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Logo } from '@/components/site/Logo';

export const Route = createFileRoute('/auth/login')({
  component: LoginComponent,
});

function LoginComponent() {
  const [identifier, setIdentifier] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'identifier' | 'code'>('identifier');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/auth/login/send-otp', { identifier });
      setStep('code');
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Unable to send SMS code';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login/verify-otp', { identifier, code });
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
      const message = err.response?.data?.message || err.message || 'SMS verification failed';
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
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {step === 'identifier' ? 'Enter your email or phone number to receive a verification code' : 'Enter the SMS code sent to your phone'}
          </p>
        </div>

        <form onSubmit={step === 'identifier' ? handleSendCode : handleVerifyCode} className="space-y-6">
          {error && (
            <div className="rounded-sm border border-[color-mix(in_srgb,var(--danger)_35%,transparent)] bg-[color-mix(in_srgb,var(--danger)_12%,transparent)] p-3 text-sm text-[var(--danger)]">
              {error}
            </div>
          )}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="identifier">Email or phone</Label>
              <Input
                id="identifier"
                type="text"
                placeholder="name@example.com or +33600000000"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>
            {step === 'code' && (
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
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? (step === 'identifier' ? 'Sending code...' : 'Verifying code...') : (step === 'identifier' ? 'Send SMS code' : 'Verify code and sign in')}
          </Button>
        </form>

        <div className="text-center text-sm">
          <p className="text-muted-foreground">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={() => navigate({ to: '/auth/register' })}
              className="font-semibold text-primary hover:underline"
            >
              Sign up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
