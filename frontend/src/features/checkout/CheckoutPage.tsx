import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, ArrowLeft, Check, CreditCard, Lock, ShieldAlert, ShoppingBag } from 'lucide-react';
import { ApiError } from '@/api/client';
import type { CartItemProblem, CartPreviewItem } from '@/api/types';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { ProductImage } from '@/components/ProductImage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCartPreview } from '@/features/cart/api';
import {
  extractCheckoutConflictItems,
  extractDeclinedOrderId,
  submitCheckout,
} from '@/features/checkout/api';
import {
  createCheckoutToken,
  formatCardNumber,
  formatCvc,
  formatExpiry,
  TEST_CARD_DECLINE,
  TEST_CARD_SUCCESS,
  validateCheckoutForm,
  type CheckoutFormErrors,
} from '@/features/checkout/paymentCard';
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

function CheckoutSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6" aria-busy="true">
      <div className="mb-6 h-8 w-56 animate-pulse bg-surface-hover/50" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        <div className="h-96 animate-pulse border border-border bg-surface p-6" />
        <div className="h-72 animate-pulse border border-border bg-surface p-5" />
      </div>
    </div>
  );
}

function CheckoutStepper() {
  return (
    <nav aria-label="Checkout progress" className="flex flex-wrap items-center gap-3 text-xs font-bold">
      <Link
        to="/cart"
        className="flex items-center gap-2 text-text-subtle transition-colors hover:text-accent"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-success bg-success/20 text-success">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span>1. Cart</span>
      </Link>

      <span className="h-px w-6 bg-border" aria-hidden="true" />

      <div className="flex items-center gap-2 text-text">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-mint text-accent-foreground tabular-nums">
          2
        </span>
        <span>2. Payment</span>
      </div>

      <span className="h-px w-6 bg-border" aria-hidden="true" />

      <div className="flex items-center gap-2 text-text-muted">
        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-border bg-bg-alt text-text-muted tabular-nums">
          3
        </span>
        <span>3. Keys</span>
      </div>
    </nav>
  );
}

function SummaryItemRow({
  item,
  conflictProblem,
}: {
  item: CartPreviewItem;
  conflictProblem?: CartItemProblem;
}) {
  const effectiveProblem = conflictProblem ?? item.problem;
  const isUnavailable = Boolean(effectiveProblem) || !item.available;

  if (item.problem === 'not_found') {
    return (
      <div className="flex items-start justify-between gap-3 border border-danger/70 bg-danger/5 p-3">
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-bold text-text">Unavailable offer (#{item.offer_id})</p>
          <span className="inline-block rounded-sm bg-danger px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-text">
            {problemLabel(effectiveProblem)}
          </span>
        </div>
        <span className="text-sm font-semibold text-text-muted">—</span>
      </div>
    );
  }

  return (
    <div
      className={`flex items-start justify-between gap-3 border p-3 ${
        isUnavailable ? 'border-danger/70 bg-danger/5' : 'border-border bg-bg-alt'
      }`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <div className="h-14 w-11 shrink-0 overflow-hidden border border-border-card/60 bg-surface-card">
          <ProductImage
            src={item.image_url}
            alt={item.product_title ?? `Offer #${item.offer_id}`}
          />
        </div>
        <div className="min-w-0 space-y-1">
          <p className="line-clamp-2 text-sm font-bold leading-snug text-text">
            {item.product_title ?? `Offer #${item.offer_id}`}
          </p>
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-text-muted">
            {item.platform && <span className="text-text-subtle">{item.platform}</span>}
            {item.region && (
              <>
                <span>•</span>
                <span className="font-bold uppercase text-region">{item.region}</span>
              </>
            )}
            <span>•</span>
            <span>Qty: 1</span>
          </div>
          {item.seller_name && (
            <p className="text-[11px] text-text-muted">Seller: {item.seller_name}</p>
          )}
          {isUnavailable && (
            <span className="inline-block rounded-sm bg-danger px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-text">
              {problemLabel(effectiveProblem)}
            </span>
          )}
        </div>
      </div>

      <div className="shrink-0 text-right">
        {item.price ? (
          <span
            className={`text-sm font-extrabold tabular-nums ${
              isUnavailable ? 'text-text-muted line-through' : 'text-text'
            }`}
          >
            {formatMoney(item.price.amount_cents, item.price.currency)}
          </span>
        ) : (
          <span className="text-sm font-semibold text-text-muted">—</span>
        )}
      </div>
    </div>
  );
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const offerIds = useCartStore((state) => state.offerIds);
  const clearCart = useCartStore((state) => state.clearCart);
  const previewQuery = useCartPreview(offerIds);

  const [checkoutToken, setCheckoutToken] = useState<string>(() => createCheckoutToken());
  const offerIdsKey = offerIds.join(',');
  const prevOfferIdsKeyRef = useRef(offerIdsKey);

  const [cardholder, setCardholder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  const [fieldErrors, setFieldErrors] = useState<CheckoutFormErrors>({});
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [conflictMap, setConflictMap] = useState<Record<number, CartItemProblem>>({});
  const [hasItemConflict, setHasItemConflict] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [redirectingToOrder, setRedirectingToOrder] = useState(false);

  useEffect(() => {
    if (prevOfferIdsKeyRef.current !== offerIdsKey) {
      prevOfferIdsKeyRef.current = offerIdsKey;
      setCheckoutToken(createCheckoutToken());
      setCheckoutError(null);
      setConflictMap({});
      setHasItemConflict(false);
    }
  }, [offerIdsKey]);

  function fillTestCard(card: string) {
    setCardholder('Demo Buyer');
    setCardNumber(card);
    setExpiry('12/29');
    setCvc('123');
    setFieldErrors({});
    setCheckoutError(null);
  }

  if (redirectingToOrder) {
    return <CheckoutSkeleton />;
  }

  if (offerIds.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <EmptyState
          title="Your cart is empty"
          description="Add a game key to your cart before checking out."
          actionLabel="Browse store"
          actionTo="/store"
        />
      </div>
    );
  }

  if (previewQuery.isLoading) {
    return <CheckoutSkeleton />;
  }

  if (previewQuery.isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ErrorState
          message={
            previewQuery.error instanceof Error
              ? previewQuery.error.message
              : 'Unable to load checkout summary.'
          }
          onRetry={() => previewQuery.refetch()}
        />
      </div>
    );
  }

  const preview = previewQuery.data?.data;
  const items = preview?.items ?? [];
  const total = preview?.total ?? { amount_cents: 0, currency: 'EUR' };

  const availableItems = items.filter(
    (item) => item.available && !conflictMap[item.offer_id]
  );
  const hasPreviewUnavailable = items.some((item) => !item.available);
  const showBackToCart = hasItemConflict || hasPreviewUnavailable || Object.keys(conflictMap).length > 0;
  const payDisabled =
    submitting || availableItems.length === 0 || hasPreviewUnavailable;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || payDisabled) {
      return;
    }

    const validation = validateCheckoutForm({ cardholder, cardNumber, expiry, cvc });
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setFieldErrors({});
    setCheckoutError(null);
    setConflictMap({});
    setHasItemConflict(false);

    try {
      const response = await submitCheckout({
        offer_ids: offerIds,
        payment_method_token: validation.paymentMethodToken,
        checkout_token: checkoutToken,
      });

      setRedirectingToOrder(true);
      clearCart();
      void queryClient.invalidateQueries({ queryKey: ['cart'] });
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      void queryClient.invalidateQueries({ queryKey: ['home'] });
      navigate(`/orders/${response.data.id}`, { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 402) {
          const declinedOrderId = extractDeclinedOrderId(error);
          setCheckoutToken(createCheckoutToken());
          setCheckoutError(
            declinedOrderId !== null
              ? `${error.message} (Order #${declinedOrderId}). Your cart has been preserved — try the success test card to complete checkout.`
              : `${error.message} Your cart has been preserved — try the success test card to complete checkout.`
          );
          return;
        }

        if (error.status === 409) {
          const conflicts = extractCheckoutConflictItems(error);
          if (conflicts.length > 0) {
            const nextMap: Record<number, CartItemProblem> = {};
            for (const conflict of conflicts) {
              nextMap[conflict.offer_id] = conflict.problem;
            }
            setConflictMap(nextMap);
            setHasItemConflict(true);
            setCheckoutError(error.message);
            void previewQuery.refetch();
          } else {
            setCheckoutToken(createCheckoutToken());
            setCheckoutError(`${error.message} Please try submitting again.`);
          }
          return;
        }

        if (error.status === 422) {
          const firstValidationMsg = error.errors
            ? Object.values(error.errors).flat()[0]
            : undefined;
          setCheckoutError(firstValidationMsg || error.message);
          return;
        }

        if (error.status === 429) {
          setCheckoutError(
            error.message || 'Too many checkout attempts. Please wait a moment and try again.'
          );
          return;
        }

        setCheckoutError(error.message);
      } else {
        setCheckoutError('Unable to complete checkout. Please try again.');
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text md:text-3xl">
            Checkout
          </h1>
          <p className="mt-1 text-sm text-text-subtle">
            Complete your simulated payment to receive your digital keys.
          </p>
        </div>
        <CheckoutStepper />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]">
        <section className="space-y-5 border border-border bg-surface p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-accent" aria-hidden="true" />
              <h2 className="text-lg font-bold text-text">Payment details</h2>
            </div>
            <span className="rounded-sm border border-mint/50 bg-mint/15 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-mint">
              Simulated payment
            </span>
          </div>

          <div className="space-y-3 border border-border bg-bg-alt p-4">
            <div className="flex items-start gap-2.5 text-xs text-text-subtle leading-relaxed">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-mint" aria-hidden="true" />
              <p>
                This is a <strong className="text-text">simulated payment</strong> form for demo
                purposes. Card numbers are mapped locally to a mock payment token and are never sent
                to the backend.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 border-t border-border/60 pt-3 text-xs sm:grid-cols-2">
              <div className="flex items-center justify-between gap-2 border border-border bg-surface-card p-2.5">
                <div className="min-w-0">
                  <div className="font-bold text-success">Approve test card</div>
                  <div className="font-mono text-text tabular-nums">{TEST_CARD_SUCCESS}</div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fillTestCard(TEST_CARD_SUCCESS)}
                  disabled={submitting}
                >
                  Use
                </Button>
              </div>

              <div className="flex items-center justify-between gap-2 border border-border bg-surface-card p-2.5">
                <div className="min-w-0">
                  <div className="font-bold text-danger">Decline test card</div>
                  <div className="font-mono text-text tabular-nums">{TEST_CARD_DECLINE}</div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fillTestCard(TEST_CARD_DECLINE)}
                  disabled={submitting}
                >
                  Use
                </Button>
              </div>
            </div>
          </div>

          {(checkoutError || hasPreviewUnavailable) && (
            <div
              role="alert"
              className="space-y-3 border border-danger bg-danger/10 p-4 text-sm text-text"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
                <p>
                  {checkoutError ??
                    'One or more items in your cart are no longer available. Return to your cart to remove them.'}
                </p>
              </div>
              {showBackToCart && (
                <div>
                  <Link to="/cart">
                    <Button variant="outline" size="sm" className="border-danger text-text hover:bg-danger/20">
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Back to cart
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}

          <form
            id="checkout-payment-form"
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="checkout-cardholder">Cardholder name</Label>
              <Input
                id="checkout-cardholder"
                name="cardholder"
                type="text"
                autoComplete="off"
                placeholder="Demo Buyer"
                value={cardholder}
                onChange={(e) => {
                  setCardholder(e.target.value);
                  if (fieldErrors.cardholder) {
                    setFieldErrors((prev) => ({ ...prev, cardholder: undefined }));
                  }
                }}
                disabled={submitting}
              />
              {fieldErrors.cardholder && (
                <p className="text-xs text-danger">{fieldErrors.cardholder}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="checkout-card-number">Test card number</Label>
              <Input
                id="checkout-card-number"
                name="cardNumber"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="4242 4242 4242 4242"
                className="font-mono tabular-nums"
                value={cardNumber}
                onChange={(e) => {
                  setCardNumber(formatCardNumber(e.target.value));
                  if (fieldErrors.cardNumber) {
                    setFieldErrors((prev) => ({ ...prev, cardNumber: undefined }));
                  }
                }}
                disabled={submitting}
              />
              {fieldErrors.cardNumber && (
                <p className="text-xs text-danger">{fieldErrors.cardNumber}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="checkout-expiry">Expiry (MM/YY)</Label>
                <Input
                  id="checkout-expiry"
                  name="expiry"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="12/29"
                  className="font-mono tabular-nums"
                  value={expiry}
                  onChange={(e) => {
                    setExpiry(formatExpiry(e.target.value));
                    if (fieldErrors.expiry) {
                      setFieldErrors((prev) => ({ ...prev, expiry: undefined }));
                    }
                  }}
                  disabled={submitting}
                />
                {fieldErrors.expiry && (
                  <p className="text-xs text-danger">{fieldErrors.expiry}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="checkout-cvc">CVC</Label>
                <Input
                  id="checkout-cvc"
                  name="cvc"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="123"
                  className="font-mono tabular-nums"
                  value={cvc}
                  onChange={(e) => {
                    setCvc(formatCvc(e.target.value));
                    if (fieldErrors.cvc) {
                      setFieldErrors((prev) => ({ ...prev, cvc: undefined }));
                    }
                  }}
                  disabled={submitting}
                />
                {fieldErrors.cvc && (
                  <p className="text-xs text-danger">{fieldErrors.cvc}</p>
                )}
              </div>
            </div>
          </form>
        </section>

        <aside className="space-y-4 border border-border bg-surface p-5 lg:sticky lg:top-32">
          <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-mint" aria-hidden="true" />
              <h2 className="text-base font-bold text-text">Order Summary</h2>
            </div>
            <Link
              to="/cart"
              className="text-xs font-bold text-accent hover:underline"
            >
              Edit cart
            </Link>
          </div>

          <div className="space-y-2.5">
            {items.map((item) => (
              <SummaryItemRow
                key={item.offer_id}
                item={item}
                conflictProblem={conflictMap[item.offer_id]}
              />
            ))}
          </div>

          <div className="space-y-2 border-t border-border/60 pt-3 text-sm">
            <div className="flex items-center justify-between text-text-subtle">
              <span>Items</span>
              <span className="font-semibold text-text tabular-nums">{items.length}</span>
            </div>
            <div className="flex items-center justify-between pt-1 text-base font-extrabold text-text">
              <span>Total</span>
              <span className="text-xl tabular-nums">
                {formatMoney(total.amount_cents, total.currency)}
              </span>
            </div>
          </div>

          <Button
            type="submit"
            form="checkout-payment-form"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={payDisabled}
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            {submitting
              ? 'Processing payment...'
              : `Pay ${formatMoney(total.amount_cents, total.currency)}`}
          </Button>

          <p className="text-center text-xs text-text-muted">
            Simulated checkout — no real card details are sent or charged.
          </p>
        </aside>
      </div>
    </div>
  );
}
