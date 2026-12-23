import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  actionTo,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="space-y-4 border border-border bg-surface p-8 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center border border-border bg-surface-card text-text-muted">
        {icon ?? <SearchX className="h-5 w-5" aria-hidden="true" />}
      </div>
      <div className="mx-auto max-w-md space-y-1">
        <h2 className="text-lg font-bold text-text">{title}</h2>
        <p className="text-sm text-text-subtle">{description}</p>
      </div>
      {actionLabel && actionTo && (
        <div>
          <Link to={actionTo}>
            <Button variant="primary">{actionLabel}</Button>
          </Link>
        </div>
      )}
      {actionLabel && !actionTo && onAction && (
        <div>
          <Button variant="outline" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
