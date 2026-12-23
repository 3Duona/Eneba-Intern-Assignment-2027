import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CheckCircle2, KeyRound, PackageX } from 'lucide-react';
import { ApiError } from '@/api/client';
import { ErrorState } from '@/components/ErrorState';
import { KeyBox } from '@/components/KeyBox';
import { OrderDetailSkeleton } from '@/components/LoadingState';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { useOrderDetail } from '@/features/orders/api';
import { formatMoney } from '@/lib/formatMoney';

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const orderQuery = useOrderDetail(id);

  if (orderQuery.isLoading) {
    return <OrderDetailSkeleton />;
  }

  if (orderQuery.isError) {
    if (orderQuery.error instanceof ApiError && orderQuery.error.status === 404) {
      return (
        <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
          <div className="space-y-4 border border-border bg-surface p-6 text-center md:p-8">
            <div className="mx-auto flex h-11 w-11 items-center justify-center border border-border bg-surface-card text-text-muted">
              <PackageX className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h1 className="text-xl font-extrabold text-text md:text-2xl">Order not found</h1>
              <p className="text-sm text-text-subtle">
                This order does not exist or does not belong to your account.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <Link to="/orders">
                <Button variant="primary">Back to my orders</Button>
              </Link>
              <Link to="/store">
                <Button variant="outline">Browse store</Button>
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <ErrorState
          message={
            orderQuery.error instanceof Error
              ? orderQuery.error.message
              : 'Unable to load order details.'
          }
          onRetry={() => orderQuery.refetch()}
        />
      </div>
    );
  }

  const order = orderQuery.data?.data;
  if (!order) {
    return null;
  }

  const isPaid = order.status === 'paid';

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to my orders
        </Link>
      </div>

      <section className="space-y-4 border border-border bg-surface p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-text tabular-nums md:text-3xl">
              Order #{order.id}
            </h1>
            <StatusBadge status={order.status} />
          </div>
          <div className="text-left sm:text-right">
            <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Total
            </div>
            <div className="text-2xl font-extrabold text-text tabular-nums">
              {formatMoney(order.total.amount_cents, order.total.currency)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Placed
            </div>
            <div className="mt-0.5 font-semibold text-text">
              {formatDate(order.created_at)}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Paid
            </div>
            <div className="mt-0.5 font-semibold text-text">
              {order.paid_at ? formatDate(order.paid_at) : '—'}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Items
            </div>
            <div className="mt-0.5 font-semibold text-text tabular-nums">
              {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
            </div>
          </div>
        </div>
      </section>

      {isPaid ? (
        <div className="flex items-start gap-3 border border-success/40 bg-success/10 p-4 text-sm text-text">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
          <div>
            <p className="font-bold text-success">Payment confirmed — your keys are ready</p>
            <p className="mt-0.5 text-text-subtle">
              Copy your digital key below and redeem it on the corresponding platform.
            </p>
          </div>
        </div>
      ) : (
        <div
          role="alert"
          className="space-y-3 border border-danger bg-danger/10 p-4 text-sm text-text"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
            <div>
              <p className="font-bold text-danger">Payment failed — no keys issued</p>
              <p className="mt-0.5 text-text-subtle">
                The simulated payment was declined, so no digital keys were allocated for this
                order.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pl-8">
            <Link to="/store">
              <Button variant="primary" size="sm">
                Browse store
              </Button>
            </Link>
            <Link to="/cart">
              <Button variant="outline" size="sm">
                View cart
              </Button>
            </Link>
          </div>
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-xl font-bold tracking-tight text-text">
          {isPaid ? 'Digital keys' : 'Order items'}
        </h2>

        <div className="space-y-3">
          {order.items.map((item, index) => (
            <div
              key={`${item.product_title}-${index}`}
              className="space-y-3 border border-border bg-bg-alt p-4 md:p-5"
            >
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                <div className="min-w-0 space-y-1">
                  {item.product_slug ? (
                    <Link
                      to={`/products/${item.product_slug}`}
                      className="text-base font-bold text-text hover:text-accent hover:underline"
                    >
                      {item.product_title}
                    </Link>
                  ) : (
                    <h3 className="text-base font-bold text-text">{item.product_title}</h3>
                  )}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-text-muted">
                    <span className="text-text-subtle">{item.platform}</span>
                    <span>•</span>
                    <span className="font-bold uppercase tracking-wider text-region">
                      {item.region}
                    </span>
                    <span>•</span>
                    <span>Seller: {item.seller_name}</span>
                  </div>
                </div>

                <div className="shrink-0 text-lg font-extrabold text-text tabular-nums">
                  {formatMoney(item.price.amount_cents, item.price.currency)}
                </div>
              </div>

              {isPaid && item.digital_key ? (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-mint">
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Activation key</span>
                  </div>
                  <KeyBox digitalKey={item.digital_key} />
                </div>
              ) : (
                <p className="border-t border-border/50 pt-2.5 text-xs font-medium text-text-muted">
                  No key issued (payment failed).
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
