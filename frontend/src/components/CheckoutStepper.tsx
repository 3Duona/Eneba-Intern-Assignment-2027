import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface CheckoutStepperProps {
  activeStep: 1 | 2 | 3;
}

const STEPS: Array<{ step: 1 | 2 | 3; label: string }> = [
  { step: 1, label: '1. Cart' },
  { step: 2, label: '2. Payment' },
  { step: 3, label: '3. Keys' },
];

export function CheckoutStepper({ activeStep }: CheckoutStepperProps) {
  return (
    <nav
      aria-label="Checkout progress"
      className="flex flex-wrap items-center gap-2 text-xs font-bold sm:gap-3"
    >
      {STEPS.map((item, index) => {
        const isCompleted = item.step < activeStep;
        const isActive = item.step === activeStep;

        const badge = (
          <span
            className={cn(
              'flex h-6 w-6 items-center justify-center rounded-full tabular-nums',
              isCompleted && 'border border-success bg-success/20 text-success',
              isActive && 'bg-mint text-accent-foreground',
              !isCompleted && !isActive && 'border border-border bg-bg-alt text-text-muted'
            )}
          >
            {isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : item.step}
          </span>
        );

        const content = (
          <>
            {badge}
            <span>{item.label}</span>
          </>
        );

        return (
          <div key={item.step} className="flex items-center gap-2 sm:gap-3">
            {index > 0 && <span className="h-px w-4 bg-border sm:w-6" aria-hidden="true" />}
            {isCompleted && item.step === 1 ? (
              <Link
                to="/cart"
                className="flex items-center gap-2 text-text-subtle transition-colors hover:text-accent"
              >
                {content}
              </Link>
            ) : (
              <div
                aria-current={isActive ? 'step' : undefined}
                className={cn(
                  'flex items-center gap-2',
                  isActive ? 'text-text' : isCompleted ? 'text-text-subtle' : 'text-text-muted'
                )}
              >
                {content}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}
