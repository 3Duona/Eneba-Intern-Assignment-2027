import { createBrowserRouter, Link, Navigate, Outlet } from 'react-router-dom';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { useCurrentUser } from '@/features/auth/api';
import { LoginPage } from '@/features/auth/LoginPage';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { ProductDetailPage } from '@/features/product/ProductDetailPage';
import { StorePage } from '@/features/store/StorePage';
import { useAuthStore } from '@/stores/auth';

function AppLayout() {
  useCurrentUser();

  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function HomePlaceholder() {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="space-y-4 border border-border bg-surface p-6">
        <h1 className="text-2xl font-extrabold text-text">KeyVault — Digital Game Marketplace</h1>
        <p className="text-sm text-text-subtle">
          {token && user ? `Signed in as ${user.name} (${user.email})` : 'Browsing as guest.'}
        </p>
        <div>
          <Link to="/store">
            <Button variant="primary">Browse Store</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function CheckoutPlaceholder() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="border border-border bg-surface p-6">
        <h1 className="text-2xl font-extrabold text-text">Checkout</h1>
        <p className="mt-2 text-sm text-text-subtle">
          Protected route reached{user ? ` as ${user.email}` : ''}.
        </p>
      </div>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <HomePlaceholder /> },
      { path: '/store', element: <StorePage /> },
      { path: '/products/:slug', element: <ProductDetailPage /> },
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
