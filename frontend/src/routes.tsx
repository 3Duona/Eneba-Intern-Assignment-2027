import { useState } from 'react';
import { createBrowserRouter, Link, Navigate, Outlet } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { logoutRequest, useCurrentUser } from '@/features/auth/api';
import { LoginPage } from '@/features/auth/LoginPage';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { useAuthStore } from '@/stores/auth';

function AppLayout() {
  useCurrentUser();

  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutRequest();
    } catch {
      // Clear local auth even if the token was already revoked/expired
    } finally {
      clearAuth();
      queryClient.removeQueries({ queryKey: ['auth'] });
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <Link to="/" className="text-lg font-extrabold tracking-tight text-[var(--primary)]">
              GameMarketplace
            </Link>
            <nav className="flex items-center gap-4 text-sm font-medium">
              <Link to="/" className="hover:text-[var(--primary)]">
                Home
              </Link>
              <Link to="/checkout" className="hover:text-[var(--primary)]">
                Checkout
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {token ? (
              <>
                <span className="text-sm font-medium text-slate-700" data-testid="user-name">
                  {user?.name ?? 'Account'}
                </span>
                <Button variant="outline" size="sm" onClick={handleLogout} disabled={loggingOut}>
                  {loggingOut ? 'Signing out...' : 'Logout'}
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium hover:text-[var(--primary)]">
                  Sign in
                </Link>
                <Link to="/register">
                  <Button size="sm">Register</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}

function HomePlaceholder() {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <h1 className="text-xl font-bold">Game Marketplace</h1>
      <p className="mt-2 text-sm text-slate-600">
        {token && user ? `Signed in as ${user.name} (${user.email})` : 'Browsing as guest.'}
      </p>
    </div>
  );
}

function CheckoutPlaceholder() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <h1 className="text-xl font-bold">Checkout</h1>
      <p className="mt-2 text-sm text-slate-600">
        Protected route reached{user ? ` as ${user.email}` : ''}.
      </p>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <HomePlaceholder /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      {
        element: <ProtectedRoute />,
        children: [{ path: '/checkout', element: <CheckoutPlaceholder /> }],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
