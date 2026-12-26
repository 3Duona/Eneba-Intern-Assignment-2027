import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ProductSummary } from '@/api/types';
import { ProductCard } from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ProductCarouselProps {
  title: string;
  products: ProductSummary[];
  band?: 'bg' | 'bg-alt';
  showAllTo?: string;
}

export function ProductCarousel({
  title,
  products,
  band = 'bg-alt',
  showAllTo = '/store',
}: ProductCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    updateScrollState();
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateScrollState) : null;
    resizeObserver?.observe(el);

    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
      resizeObserver?.disconnect();
    };
  }, [products.length, updateScrollState]);

  if (products.length === 0) {
    return null;
  }

  const scrollTrack = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    if (direction === 'prev' && !canScrollPrev) return;
    if (direction === 'next' && !canScrollNext) return;
    const distance = Math.max(240, el.clientWidth * 0.75);
    el.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  return (
    <section className={cn('py-8 md:py-10', band === 'bg-alt' ? 'bg-bg-alt' : 'bg-bg')}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="mb-4 text-xl font-bold tracking-tight text-text md:text-2xl">{title}</h2>

        <div className="group/carousel relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              scrollTrack('prev');
            }}
            aria-disabled={!canScrollPrev}
            aria-label={`Scroll ${title} left`}
            className={cn(
              'pointer-events-none absolute left-2 top-1/2 z-20 hidden h-11 w-10 -translate-y-1/2 items-center justify-center rounded-none border border-border-strong bg-footer/85 text-text opacity-0 shadow-lg backdrop-blur-sm transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong group-hover/carousel:pointer-events-auto group-has-[:focus-visible]/carousel:pointer-events-auto md:flex',
              canScrollPrev
                ? 'cursor-pointer hover:bg-surface-elevated group-hover/carousel:opacity-100 group-has-[:focus-visible]/carousel:opacity-100'
                : 'cursor-default group-hover/carousel:opacity-50 group-has-[:focus-visible]/carousel:opacity-50'
            )}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            ref={trackRef}
            className="carousel-track flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
          >
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                enableHoverActions
                className="w-[168px] shrink-0 snap-start sm:w-[210px] lg:w-[228px]"
              />
            ))}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              scrollTrack('next');
            }}
            aria-disabled={!canScrollNext}
            aria-label={`Scroll ${title} right`}
            className={cn(
              'pointer-events-none absolute right-2 top-1/2 z-20 hidden h-11 w-10 -translate-y-1/2 items-center justify-center rounded-none border border-border-strong bg-footer/85 text-text opacity-0 shadow-lg backdrop-blur-sm transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong group-hover/carousel:pointer-events-auto group-has-[:focus-visible]/carousel:pointer-events-auto md:flex',
              canScrollNext
                ? 'cursor-pointer hover:bg-surface-elevated group-hover/carousel:opacity-100 group-has-[:focus-visible]/carousel:opacity-100'
                : 'cursor-default group-hover/carousel:opacity-50 group-has-[:focus-visible]/carousel:opacity-50'
            )}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex justify-center">
          <Link to={showAllTo}>
            <Button variant="outline">Show all</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
