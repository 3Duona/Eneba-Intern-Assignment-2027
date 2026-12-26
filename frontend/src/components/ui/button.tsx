import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-none font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong disabled:pointer-events-none cursor-pointer',
  {
    variants: {
      variant: {
        primary:
          'bg-accent text-accent-foreground hover:bg-accent-hover disabled:bg-accent-disabled disabled:text-accent-foreground/70',
        default:
          'bg-accent text-accent-foreground hover:bg-accent-hover disabled:bg-accent-disabled disabled:text-accent-foreground/70',
        outline:
          'bg-transparent border border-border-strong text-text hover:bg-text/10 disabled:opacity-50',
        secondary:
          'bg-surface text-text border border-border hover:bg-surface-hover disabled:opacity-50',
        ghost:
          'bg-transparent text-text-subtle hover:bg-text/10 hover:text-text disabled:opacity-50',
        danger:
          'bg-danger/15 border border-danger text-danger hover:bg-danger/25 disabled:opacity-50',
        destructive:
          'bg-danger/15 border border-danger text-danger hover:bg-danger/25 disabled:opacity-50',
      },
      size: {
        default: 'h-10 px-5 text-sm',
        sm: 'h-8 px-3 text-xs',
        lg: 'h-11 px-6 text-base',
        icon: 'h-10 w-10 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = 'Button';
