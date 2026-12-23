import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import { ApiError } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { loginRequest } from '@/features/auth/api';
import { getSafeRedirect } from '@/features/auth/redirect';
import { useAuthStore } from '@/stores/auth';

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const setAuth = useAuthStore((state) => state.setAuth);

  const rawRedirect = searchParams.get('redirect');
  const redirectTarget = getSafeRedirect(rawRedirect);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  if (token) {
    return <Navigate to={redirectTarget} replace />;
  }

  function clearFieldError(field: string) {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setGeneralError(null);
    setFieldErrors({});

    try {
      const response = await loginRequest({ email, password });
      setAuth(response.data.token, response.data.user);
      await queryClient.invalidateQueries({ queryKey: ['auth'] });
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.errors) {
          setFieldErrors(error.errors);
        }
        setGeneralError(error.message);
      } else {
        setGeneralError('Unable to sign in. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const registerHref = rawRedirect
    ? `/register?redirect=${encodeURIComponent(rawRedirect)}`
    : '/register';

  return (
    <div className="flex w-full flex-1 items-center bg-surface-card">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_420px] lg:gap-12 lg:py-16">
        <div className="space-y-4 text-center lg:text-left">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-text sm:text-4xl lg:text-5xl">
            Welcome back!
            <br />
            Good to see you again.
          </h1>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-text-subtle lg:mx-0 lg:text-base">
            Sign in to complete checkout, manage your orders, and access your digital game keys
            anytime.
          </p>
        </div>

        <Card className="w-full border-border bg-bg">
          <CardHeader className="p-6 md:p-8 md:pb-4">
            <h2 className="text-2xl font-extrabold tracking-tight text-text">Sign in</h2>
            <CardDescription className="text-text-muted">
              New here?{' '}
              <Link to={registerHref} className="font-bold text-accent hover:underline">
                Create an account
              </Link>
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="space-y-4 px-6 pb-4 pt-0 md:px-8">
              {generalError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 border border-danger bg-danger/15 px-3.5 py-2.5 text-sm text-text"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
                  <span>{generalError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  aria-invalid={Boolean(fieldErrors.email?.[0])}
                  className="bg-surface-input-alt"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  placeholder="you@example.com"
                />
                {fieldErrors.email?.[0] && (
                  <p className="text-xs font-medium text-danger">{fieldErrors.email[0]}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="login-password">Password</Label>
                <Input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  aria-invalid={Boolean(fieldErrors.password?.[0])}
                  className="bg-surface-input-alt"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError('password');
                  }}
                />
                {fieldErrors.password?.[0] && (
                  <p className="text-xs font-medium text-danger">{fieldErrors.password[0]}</p>
                )}
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-3 px-6 pb-6 pt-2 md:px-8 md:pb-8">
              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign in'}
              </Button>
              <p className="text-center text-sm text-text-muted">
                Don&apos;t have an account?{' '}
                <Link to={registerHref} className="font-bold text-accent hover:underline">
                  Create one
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
