import { Link } from 'react-router-dom';
import type { ProductSummary } from '@/api/types';
import { PriceTag } from '@/components/PriceTag';
import { ProductImage } from '@/components/ProductImage';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: ProductSummary;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const isAvailable = product.in_stock && product.lowest_price !== null;

  return (
    <Link
      to={`/products/${product.slug}`}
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
