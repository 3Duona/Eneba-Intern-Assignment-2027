import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { useCurrentUser } from '@/features/auth/api';
import { LoginPage } from '@/features/auth/LoginPage';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { CartPage } from '@/features/cart/CartPage';
import { HomePage } from '@/features/home/HomePage';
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
      { path: '/', element: <HomePage /> },
      { path: '/store', element: <StorePage /> },
      { path: '/products/:slug', element: <ProductDetailPage /> },
      { path: '/cart', element: <CartPage /> },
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
