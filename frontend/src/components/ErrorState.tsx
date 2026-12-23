import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'We could not load this content. Please try again.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="space-y-3 border border-danger/50 bg-surface p-6 text-center"
    >
      <div className="mx-auto flex h-10 w-10 items-center justify-center border border-danger/40 bg-danger/15 text-danger">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <h2 className="text-base font-bold text-text">{title}</h2>
        <p className="text-sm text-text-subtle">{message}</p>
      </div>
      {onRetry && (
        <div>
          <Button variant="outline" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
