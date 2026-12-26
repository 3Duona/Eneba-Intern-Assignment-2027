import { useEffect, useRef, useState } from 'react';
import { Check, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ProductSummary } from '@/api/types';
import { PriceTag } from '@/components/PriceTag';
import { ProductImage } from '@/components/ProductImage';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useCartStore } from '@/stores/cart';

interface ProductCardProps {
  product: ProductSummary;
  className?: string;
  enableHoverActions?: boolean;
}

export function ProductCard({
  product,
  className,
  enableHoverActions = false,
}: ProductCardProps) {
  const isAvailable = product.in_stock && product.lowest_price !== null;
  const offerId = product.lowest_offer_id;
  const productHref = `/products/${product.slug}`;

  const inCart = useCartStore((state) =>
    offerId !== null ? state.offerIds.includes(offerId) : false
  );
  const addOffer = useCartStore((state) => state.addOffer);

  const [cartFullNotice, setCartFullNotice] = useState(false);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  if (!enableHoverActions) {
    return (
      <Link
        to={productHref}
        className={cn(
          'group flex flex-col overflow-hidden rounded-none border border-border-card bg-surface-card transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong',
          className
        )}
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-bg-alt">
          <ProductImage
            src={product.image_url}
            alt={product.title}
            className={cn(
              'transition-transform duration-200 group-hover:scale-[1.02]',
              !isAvailable && 'opacity-45 grayscale-[30%]'
            )}
          />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-footer/85 px-2.5 py-1.5 backdrop-blur-sm">
            <span className="truncate text-xs font-medium text-text">{product.platform.name}</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-1.5 p-3">
          <h3 className="min-h-[2.5rem] line-clamp-2 text-sm font-semibold leading-snug text-text">
            {product.title}
          </h3>

          <span
            className={cn(
              'text-[11px] font-bold uppercase tracking-wider',
              isAvailable ? 'text-region' : 'text-text-muted'
            )}
          >
            {isAvailable ? 'Digital key' : 'Sold out'}
          </span>

          <div className="mt-auto pt-1">
            {isAvailable && product.lowest_price ? (
              <PriceTag
                priceCents={product.lowest_price.amount_cents}
                listPriceCents={product.list_price.amount_cents}
                currency={product.lowest_price.currency}
                prefix="From"
                size="md"
              />
            ) : (
              <span className="text-sm font-bold text-text-muted">Currently unavailable</span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  function handleAddToCart() {
    if (offerId === null) return;
    const result = addOffer(offerId);
    if (result === 'full') {
      setCartFullNotice(true);
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      noticeTimerRef.current = window.setTimeout(() => {
        setCartFullNotice(false);
        noticeTimerRef.current = null;
      }, 2500);
    }
  }

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-none border border-border-card bg-surface-card transition-colors',
        className
      )}
    >
      <div className="relative aspect-[3/4] w-full shrink-0 overflow-hidden bg-bg-alt">
        <Link to={productHref} className="block h-full w-full focus-visible:outline-none">
          <ProductImage
            src={product.image_url}
            alt={product.title}
            className={cn(
              'transition-transform duration-200 group-hover:scale-[1.02]',
              !isAvailable && 'opacity-45 grayscale-[30%]'
            )}
          />
        </Link>
      </div>

      {/* Sliding panel: platform bar cap + card body + hidden bottom action drawer */}
      <div className="relative z-10 flex flex-1 flex-col bg-surface-card transition-transform duration-200 ease-out md:group-hover:-translate-y-[96px] md:group-focus-within:-translate-y-[96px]">
        <div className="pointer-events-none absolute inset-x-0 bottom-full flex items-center justify-between bg-footer/85 px-2.5 py-1.5 backdrop-blur-sm">
          <span className="truncate text-xs font-medium text-text">{product.platform.name}</span>
        </div>

        <div className="flex flex-1 flex-col gap-1.5 p-3">
          <h3 className="min-h-[2.5rem] line-clamp-2 text-sm font-semibold leading-snug text-text">
            <Link
              to={productHref}
              className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong"
            >
              {product.title}
            </Link>
          </h3>

          <span
            className={cn(
              'text-[11px] font-bold uppercase tracking-wider',
              isAvailable ? 'text-region' : 'text-text-muted'
            )}
          >
            {isAvailable ? 'Digital key' : 'Sold out'}
          </span>

          <div className="mt-auto pt-1">
            {isAvailable && product.lowest_price ? (
              <PriceTag
                priceCents={product.lowest_price.amount_cents}
                listPriceCents={product.list_price.amount_cents}
                currency={product.lowest_price.currency}
                prefix="From"
                size="md"
              />
            ) : (
              <span className="text-sm font-bold text-text-muted">Currently unavailable</span>
            )}
          </div>
        </div>

        <div className="absolute inset-x-0 top-full hidden h-[96px] flex-col gap-2 bg-surface-card px-3 pb-3 pt-1 md:flex">
          {inCart ? (
            <Link
              to="/cart"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'sm' }),
                'h-9 w-full border-success text-success hover:bg-success/10'
              )}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              In cart
            </Link>
          ) : isAvailable && offerId !== null ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleAddToCart}
              className="h-9 w-full"
            >
              {cartFullNotice ? (
                'Cart full (max 20)'
              ) : (
                <>
                  <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                  Add to cart
                </>
              )}
            </Button>
          ) : (
            <Button type="button" variant="secondary" size="sm" disabled className="h-9 w-full">
              Sold out
            </Button>
          )}

          <Link
            to={`${productHref}#offers`}
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'h-9 w-full')}
          >
            View offers
          </Link>
        </div>
      </div>
    </article>
  );
}
