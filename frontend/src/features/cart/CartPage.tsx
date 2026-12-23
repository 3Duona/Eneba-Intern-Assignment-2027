import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import type { CartItemProblem, CartPreviewItem } from '@/api/types';
import { CheckoutStepper } from '@/components/CheckoutStepper';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { ProductImage } from '@/components/ProductImage';
import { Button } from '@/components/ui/button';
import { useCartPreview } from '@/features/cart/api';
import { formatMoney } from '@/lib/formatMoney';
import { useCartStore } from '@/stores/cart';

function problemLabel(problem: CartItemProblem | null): string {
  switch (problem) {
    case 'not_found':
      return 'No longer exists';
    case 'inactive':
      return 'Offer unavailable';
    case 'out_of_stock':
      return 'Out of stock';
    default:
      return 'Unavailable';
  }
}

function problemDescription(problem: CartItemProblem | null): string {
  switch (problem) {
    case 'not_found':
      return 'This offer was removed and is no longer available for purchase.';
    case 'inactive':
      return 'This offer or product is currently inactive.';
    case 'out_of_stock':
      return 'All keys for this offer are currently sold out.';
    default:
      return 'This item cannot be purchased right now.';
  }
}

function CartSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6" aria-busy="true">
      <div className="mb-6 h-8 w-48 animate-pulse bg-surface-hover/50" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="flex gap-4 border border-border bg-surface-card p-4"
            >
              <div className="h-24 w-18 shrink-0 animate-pulse bg-surface-hover/50" />
              <div className="flex-1 space-y-2">
                <div className="h-5 w-2/3 animate-pulse bg-surface-hover/50" />
                <div className="h-4 w-1/2 animate-pulse bg-surface-hover/50" />
                <div className="h-4 w-1/3 animate-pulse bg-surface-hover/50" />
              </div>
            </div>
          ))}
        </div>
        <div className="h-60 animate-pulse border border-border bg-surface p-5" />
      </div>
    </div>
  );
}

function CartItemRow({
  item,
  onRemove,
}: {
  item: CartPreviewItem;
  onRemove: (offerId: number) => void;
}) {
  if (item.problem === 'not_found') {
    return (
      <div className="flex flex-col justify-between gap-4 border border-danger/70 bg-surface-card p-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-20 w-15 shrink-0 items-center justify-center border border-danger/40 bg-danger/10 text-danger">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-text">
                Unavailable offer (#{item.offer_id})
              </span>
              <span className="rounded-sm bg-danger px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-text">
                {problemLabel(item.problem)}
              </span>
            </div>
            <p className="text-xs text-text-subtle">{problemDescription(item.problem)}</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onRemove(item.offer_id)}
          className="shrink-0 self-start border-danger/60 text-danger hover:bg-danger/15 sm:self-center"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Remove
        </Button>
      </div>
    );
  }

  const canLinkToProduct = Boolean(item.product_slug) && item.problem !== 'inactive';

  return (
    <div
      className={`flex flex-col justify-between gap-4 border p-4 sm:flex-row sm:items-center ${
        item.available
          ? 'border-border bg-surface-card'
          : 'border-danger/70 bg-surface-card/80'
      }`}
    >
      <div className="flex min-w-0 items-start gap-4">
        <div className="h-24 w-18 shrink-0 overflow-hidden border border-border-card/60 bg-bg-alt">
          <ProductImage
            src={item.image_url}
            alt={item.product_title ?? `Offer #${item.offer_id}`}
          />
        </div>

        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            {canLinkToProduct ? (
              <Link
                to={`/products/${item.product_slug}`}
                className="truncate text-base font-bold text-text hover:text-accent"
              >
                {item.product_title}
              </Link>
            ) : (
              <span className="truncate text-base font-bold text-text">
                {item.product_title ?? `Offer #${item.offer_id}`}
              </span>
            )}
            {!item.available && (
              <span className="rounded-sm bg-danger px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-text">
                {problemLabel(item.problem)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            {item.platform && <span className="font-semibold text-text-subtle">{item.platform}</span>}
            {item.region && (
              <>
                <span className="text-text-muted">•</span>
                <span className="font-bold uppercase tracking-wider text-region">
                  {item.region}
                </span>
              </>
            )}
            {item.seller_name && (
              <>
                <span className="text-text-muted">•</span>
                <span className="text-text-muted">Seller: {item.seller_name}</span>
              </>
            )}
            <span className="text-text-muted">•</span>
            <span className="text-text-muted">Qty: 1</span>
          </div>

          {!item.available && (
            <p className="text-xs text-danger">{problemDescription(item.problem)}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-border/40 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
        <div className="text-left sm:text-right">
          {item.price ? (
            <div
              className={`text-lg font-extrabold tabular-nums ${
                item.available ? 'text-text' : 'text-text-muted line-through'
              }`}
            >
              {formatMoney(item.price.amount_cents, item.price.currency)}
            </div>
          ) : (
            <div className="text-sm font-semibold text-text-muted">—</div>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onRemove(item.offer_id)}
          aria-label={`Remove ${item.product_title ?? `offer ${item.offer_id}`} from cart`}
          className="shrink-0"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Remove
        </Button>
      </div>
    </div>
  );
}

export function CartPage() {
  const offerIds = useCartStore((state) => state.offerIds);
  const removeOffer = useCartStore((state) => state.removeOffer);
  const removeOffers = useCartStore((state) => state.removeOffers);
  const previewQuery = useCartPreview(offerIds);

  if (offerIds.length === 0) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
        <EmptyState
          title="Your cart is empty"
          description="Browse digital game keys and add an offer to get started."
          actionLabel="Browse store"
          actionTo="/store"
        />
      </div>
    );
  }

  if (previewQuery.isLoading) {
    return <CartSkeleton />;
  }

  if (previewQuery.isError) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
        <ErrorState
          message={
            previewQuery.error instanceof Error
              ? previewQuery.error.message
              : 'Unable to load cart preview.'
          }
          onRetry={() => previewQuery.refetch()}
        />
      </div>
    );
  }

  const preview = previewQuery.data?.data;
  const items = preview?.items ?? [];
  const total = preview?.total ?? { amount_cents: 0, currency: 'EUR' };

  const availableItems = items.filter((item) => item.available);
  const unavailableItems = items.filter((item) => !item.available);
  const canProceedToCheckout = availableItems.length > 0 && unavailableItems.length === 0;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text md:text-3xl">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-text-subtle">
            {offerIds.length} {offerIds.length === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <CheckoutStepper activeStep={1} />
          <Link
            to="/store"
            className="text-xs font-bold uppercase tracking-wider text-accent hover:underline"
          >
            Continue shopping
          </Link>
        </div>
      </div>

      {unavailableItems.length > 0 && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 border border-danger bg-danger/10 p-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2.5 text-sm text-text">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
            <span>
              {unavailableItems.length}{' '}
              {unavailableItems.length === 1 ? 'item is' : 'items are'} unavailable and{' '}
              {unavailableItems.length === 1 ? 'is' : 'are'} excluded from the total. Remove{' '}
              {unavailableItems.length === 1 ? 'it' : 'them'} before checkout.
            </span>
          </div>
          <Button
            variant="danger"
            size="sm"
            onClick={() => removeOffers(unavailableItems.map((item) => item.offer_id))}
            className="shrink-0 self-start sm:self-center"
          >
            Remove unavailable
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {items.map((item) => (
            <CartItemRow key={item.offer_id} item={item} onRemove={removeOffer} />
          ))}
        </div>

        <aside className="space-y-4 border border-border bg-surface p-5 lg:sticky lg:top-32">
          <div className="flex items-center gap-2 border-b border-border/50 pb-3">
            <ShoppingBag className="h-4 w-4 text-mint" aria-hidden="true" />
            <h2 className="text-base font-bold text-text">Order Summary</h2>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between text-text-subtle">
              <span>Available items</span>
              <span className="font-semibold text-text tabular-nums">
                {availableItems.length}
              </span>
            </div>
            {unavailableItems.length > 0 && (
              <div className="flex items-center justify-between text-danger">
                <span>Unavailable items</span>
                <span className="font-semibold tabular-nums">{unavailableItems.length}</span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-border/50 pt-3 text-base font-extrabold text-text">
              <span>Total</span>
              <span className="text-xl tabular-nums">
                {formatMoney(total.amount_cents, total.currency)}
              </span>
            </div>
          </div>

          {canProceedToCheckout ? (
            <Link to="/checkout" className="block">
              <Button variant="primary" size="lg" className="w-full">
                Proceed to checkout
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          ) : (
            <div className="space-y-2">
              <Button variant="primary" size="lg" disabled className="w-full">
                Proceed to checkout
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <p className="text-xs text-text-muted">
                {unavailableItems.length > 0
                  ? 'Remove unavailable items to continue to checkout.'
                  : 'Add at least one available item to checkout.'}
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
