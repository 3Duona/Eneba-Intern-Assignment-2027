import { createBrowserRouter, Link, Navigate, Outlet, useParams } from 'react-router-dom';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { useCurrentUser } from '@/features/auth/api';
import { LoginPage } from '@/features/auth/LoginPage';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { CartPage } from '@/features/cart/CartPage';
import { CheckoutPage } from '@/features/checkout/CheckoutPage';
import { HomePage } from '@/features/home/HomePage';
import { ProductDetailPage } from '@/features/product/ProductDetailPage';
import { StorePage } from '@/features/store/StorePage';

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

// Temporary placeholder until Session 5A implements OrdersPage & OrderDetailPage.
function OrderDetailPlaceholder() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="space-y-4 border border-border bg-surface p-6">
        <h1 className="text-2xl font-extrabold text-text">Order #{id} confirmed</h1>
        <p className="text-sm text-text-subtle">
          Your payment succeeded and your cart has been cleared. Full order history and key reveal
          will be available once the Orders page is added in Session 5A.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link to="/store">
            <Button variant="primary">Continue shopping</Button>
          </Link>
          <Link to="/">
            <Button variant="outline">Back to home</Button>
          </Link>
        </div>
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
        children: [
          { path: '/checkout', element: <CheckoutPage /> },
          { path: '/orders/:id', element: <OrderDetailPlaceholder /> },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
