import { Check, ShoppingCart } from 'lucide-react';
import type { Offer } from '@/api/types';
import { PriceTag } from '@/components/PriceTag';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface OfferRowProps {
  offer: Offer;
  listPriceCents?: number | null;
  featured?: boolean;
  inCart?: boolean;
  onAddToCart?: (offerId: number) => void;
}

export function OfferRow({
  offer,
  listPriceCents,
  featured = false,
  inCart = false,
  onAddToCart,
}: OfferRowProps) {
  const initial = offer.seller.name.trim().charAt(0).toUpperCase() || 'S';

  return (
    <div
      className={cn(
        'flex flex-col justify-between gap-4 border bg-bg-alt p-4 transition sm:flex-row sm:items-center',
        featured ? 'border-border-card/60' : 'border-transparent hover:border-border',
        !offer.in_stock && 'opacity-70'
      )}
    >
      <div className="flex items-center gap-3">
        <div
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center border border-border bg-surface-card text-sm font-extrabold text-mint"
        >
          {initial}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-sm font-bold text-text">{offer.seller.name}</span>
            {featured && offer.in_stock && (
              <span className="rounded-sm bg-mint px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-accent-foreground">
                Best price
              </span>
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-xs">
            <span className="font-bold uppercase tracking-wider text-region">{offer.region}</span>
            <span className="text-text-muted">•</span>
            <span className="text-text-muted">
              {offer.in_stock ? 'Instant digital delivery' : 'Out of stock'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <PriceTag
          priceCents={offer.price.amount_cents}
          listPriceCents={offer.in_stock ? listPriceCents : null}
          currency={offer.price.currency}
          size="md"
          className="items-start sm:items-end"
        />

        {!offer.in_stock ? (
          <Button variant="secondary" disabled className="min-w-[132px]">
            Sold out
          </Button>
        ) : inCart ? (
          <Button variant="outline" disabled className="min-w-[132px] border-success text-success">
            <Check className="h-4 w-4" aria-hidden="true" />
            In cart
          </Button>
        ) : (
          <Button
            variant={featured ? 'primary' : 'outline'}
            onClick={() => onAddToCart?.(offer.id)}
            className="min-w-[132px]"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            Add to cart
          </Button>
        )}
      </div>
    </div>
  );
}
