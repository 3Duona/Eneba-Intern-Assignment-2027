import { useRef } from 'react';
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

  if (products.length === 0) {
    return null;
  }

  const scrollTrack = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(240, el.clientWidth * 0.75);
    el.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  return (
    <section className={cn('py-8 md:py-10', band === 'bg-alt' ? 'bg-bg-alt' : 'bg-bg')}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold tracking-tight text-text md:text-2xl">{title}</h2>

          <div className="hidden items-center gap-2 md:flex">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => scrollTrack('prev')}
              aria-label={`Scroll ${title} left`}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => scrollTrack('next')}
              aria-label={`Scroll ${title} right`}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="carousel-track flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
        >
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              className="w-[168px] shrink-0 snap-start sm:w-[210px] lg:w-[228px]"
            />
          ))}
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
