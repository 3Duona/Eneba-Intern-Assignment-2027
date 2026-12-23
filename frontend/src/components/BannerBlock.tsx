import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { BannerItem } from '@/api/types';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface BannerBlockProps {
  banners: BannerItem[];
  sectionTitle?: string;
  band?: 'bg' | 'bg-alt';
}

export function BannerBlock({ banners, sectionTitle, band = 'bg' }: BannerBlockProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  if (banners.length === 0) {
    return null;
  }

  const safeIndex = activeIndex < banners.length ? activeIndex : 0;
  const active = banners[safeIndex];
  const ctaTo = active.product_slug ? `/products/${active.product_slug}` : '/store';
  const hasFailedImage = !active.image_url || Boolean(failedImages[active.image_url]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % banners.length);
  };

  return (
    <section
      aria-label={sectionTitle || 'Featured promotions'}
      className={cn('py-6 md:py-8', band === 'bg-alt' ? 'bg-bg-alt' : 'bg-bg')}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative min-h-[260px] overflow-hidden border border-border bg-surface-card md:min-h-[360px]">
          {hasFailedImage ? (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-surface-elevated via-bg to-surface-card"
            />
          ) : (
            <img
              src={active.image_url}
              alt={active.title}
              className="absolute inset-0 h-full w-full object-cover"
              onError={() =>
                setFailedImages((prev) => ({
                  ...prev,
                  [active.image_url]: true,
                }))
              }
            />
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-footer/90 via-footer/55 to-transparent"
          />

          <div
            className={cn(
              'relative z-10 flex min-h-[260px] flex-col p-6 sm:p-8 md:min-h-[360px] md:max-w-xl md:justify-center md:p-10',
              banners.length > 1 ? 'justify-center pb-16 sm:pb-16 md:pb-12' : 'justify-end'
            )}
          >
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-text md:text-3xl">
              {active.title}
            </h1>
            {active.subtitle && (
              <p className="mt-2 text-sm leading-relaxed text-text-subtle md:text-base">
                {active.subtitle}
              </p>
            )}
            <div className="mt-5">
              <Link to={ctaTo}>
                <Button variant="primary">{active.cta_label}</Button>
              </Link>
            </div>
          </div>

          {banners.length > 1 && (
            <>
              <div className="absolute right-4 bottom-4 z-10 flex items-center gap-2 sm:right-6 sm:bottom-6">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handlePrev}
                  aria-label="Previous banner"
                  className="h-9 w-9 bg-footer/70"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleNext}
                  aria-label="Next banner"
                  className="h-9 w-9 bg-footer/70"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>

              <div
                className="absolute bottom-4 left-6 z-10 flex items-center gap-1.5 sm:bottom-6 sm:left-8 md:left-10"
                role="tablist"
                aria-label="Banner slides"
              >
                {banners.map((banner, index) => (
                  <button
                    key={banner.id}
                    type="button"
                    role="tab"
                    aria-selected={index === safeIndex}
                    aria-label={`Show banner ${index + 1}: ${banner.title}`}
                    onClick={() => setActiveIndex(index)}
                    className={cn(
                      'h-2 w-6 cursor-pointer rounded-none border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong',
                      index === safeIndex
                        ? 'border-accent bg-accent'
                        : 'border-border-strong/50 bg-footer/60 hover:border-border-strong'
                    )}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
