import { computeDiscountPercent, formatMoney } from '@/lib/formatMoney';
import { cn } from '@/lib/utils';

interface PriceTagProps {
  priceCents: number;
  listPriceCents?: number | null;
  currency?: string;
  size?: 'sm' | 'md' | 'lg';
  prefix?: string;
  className?: string;
}

const priceSizeClasses = {
  sm: 'text-base md:text-lg',
  md: 'text-lg md:text-xl',
  lg: 'text-3xl',
} as const;

export function PriceTag({
  priceCents,
  listPriceCents,
  currency = 'EUR',
  size = 'md',
  prefix,
  className,
}: PriceTagProps) {
  const discountPercent = computeDiscountPercent(priceCents, listPriceCents);

  return (
    <div className={cn('flex flex-col', className)}>
      {(prefix || discountPercent !== null) && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs leading-tight">
          {prefix && <span className="text-text-muted">{prefix}</span>}
          {discountPercent !== null && listPriceCents != null && (
            <>
              <span className="text-text-muted line-through tabular-nums">
                {formatMoney(listPriceCents, currency)}
              </span>
              <span className="font-bold text-discount tabular-nums">-{discountPercent}%</span>
            </>
          )}
        </div>
      )}
      <span className={cn('font-extrabold text-text tabular-nums leading-tight', priceSizeClasses[size])}>
        {formatMoney(priceCents, currency)}
      </span>
    </div>
  );
}
