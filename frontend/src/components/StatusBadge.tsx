import type { OrderStatus } from '@/api/types';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const isPaid = status === 'paid';

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide',
        isPaid
          ? 'border-success/40 bg-success/15 text-success'
          : 'border-danger/40 bg-danger/15 text-danger',
        className
      )}
    >
      {isPaid ? 'Paid' : 'Failed'}
    </span>
  );
}
