import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Package } from 'lucide-react';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { OrdersListSkeleton } from '@/components/LoadingState';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { useOrders } from '@/features/orders/api';
import { formatMoney } from '@/lib/formatMoney';
import { cn } from '@/lib/utils';

function parsePage(value: string | null): number {
  if (!value) return 1;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parsePage(searchParams.get('page'));
  const ordersQuery = useOrders(page);

  function goToPage(nextPage: number) {
    const next = new URLSearchParams(searchParams);
    if (nextPage <= 1) {
      next.delete('page');
    } else {
      next.set('page', String(nextPage));
    }
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text md:text-3xl">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-text-subtle">
            View your purchase history and reveal digital keys for paid orders.
          </p>
        </div>
        {ordersQuery.data && (
          <span className="text-xs font-semibold text-text-muted tabular-nums">
            {ordersQuery.data.meta.total}{' '}
            {ordersQuery.data.meta.total === 1 ? 'order' : 'orders'}
          </span>
        )}
      </div>

      {ordersQuery.isLoading && <OrdersListSkeleton count={4} />}

      {ordersQuery.isError && (
        <ErrorState
          message={
            ordersQuery.error instanceof Error
              ? ordersQuery.error.message
              : 'Unable to load your orders.'
          }
          onRetry={() => ordersQuery.refetch()}
        />
      )}

      {!ordersQuery.isLoading && !ordersQuery.isError && ordersQuery.data && (
        <>
          {ordersQuery.data.data.length === 0 ? (
            <EmptyState
              title="No orders yet"
              description="Once you complete a simulated checkout, your orders and game keys will appear here."
              icon={<Package className="h-5 w-5" aria-hidden="true" />}
              actionLabel="Browse store"
              actionTo="/store"
            />
          ) : (
            <div
              aria-busy={ordersQuery.isFetching}
              className={cn(
                'space-y-3 transition-opacity duration-150',
                ordersQuery.isPlaceholderData && ordersQuery.isFetching && 'opacity-65'
              )}
            >
              {ordersQuery.data.data.map((order) => (
                <Link
                  key={order.id}
                  to={`/orders/${order.id}`}
                  className="group flex flex-col justify-between gap-4 border border-border bg-bg-alt p-4 transition-colors hover:border-border-strong hover:bg-surface-hover sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-base font-extrabold text-text tabular-nums">
                        Order #{order.id}
                      </span>
                      <StatusBadge status={order.status} />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-text-muted">
                      <span>{formatDate(order.created_at)}</span>
                      <span>•</span>
                      <span className="tabular-nums">
                        {order.item_count} {order.item_count === 1 ? 'item' : 'items'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-5 sm:justify-end">
                    <span className="text-lg font-extrabold text-text tabular-nums">
                      {formatMoney(order.total.amount_cents, order.total.currency)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-accent group-hover:underline">
                      {order.status === 'paid' ? 'View keys' : 'View details'}
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {ordersQuery.data.meta.last_page > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => goToPage(ordersQuery.data.meta.current_page - 1)}
                disabled={ordersQuery.data.meta.current_page <= 1}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </Button>
              <span className="text-xs font-semibold text-text-subtle tabular-nums">
                Page {ordersQuery.data.meta.current_page} of {ordersQuery.data.meta.last_page}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => goToPage(ordersQuery.data.meta.current_page + 1)}
                disabled={
                  ordersQuery.data.meta.current_page >= ordersQuery.data.meta.last_page
                }
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
