import type { HomepageSection } from '@/api/types';
import { BannerBlock } from '@/components/BannerBlock';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { BannerSkeleton, ProductCarouselSkeleton } from '@/components/LoadingState';
import { ProductCarousel } from '@/components/ProductCarousel';
import {
  useBannerBlock,
  useHomeLayout,
  useProductCarouselBlock,
} from '@/features/home/api';
import { cn } from '@/lib/utils';

const SUPPORTED_BLOCK_TYPES = new Set(['banner', 'product_carousel']);

function HomeBannerSection({
  section,
  band,
}: {
  section: HomepageSection;
  band: 'bg' | 'bg-alt';
}) {
  const { data, isLoading, isError, refetch } = useBannerBlock(section.key);

  if (isLoading) {
    return <BannerSkeleton band={band} />;
  }

  if (isError) {
    return (
      <section className={cn('py-6 md:py-8', band === 'bg-alt' ? 'bg-bg-alt' : 'bg-bg')}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <ErrorState
            title={`Could not load ${section.title}`}
            message="Please try again to load featured promotions."
            onRetry={() => {
              void refetch();
            }}
          />
        </div>
      </section>
    );
  }

  const banners = data?.data ?? [];
  if (banners.length === 0) {
    return null;
  }

  return <BannerBlock banners={banners} sectionTitle={section.title} band={band} />;
}

function HomeProductCarouselSection({
  section,
  band,
}: {
  section: HomepageSection;
  band: 'bg' | 'bg-alt';
}) {
  const { data, isLoading, isError, refetch } = useProductCarouselBlock(section.key);

  if (isLoading) {
    return <ProductCarouselSkeleton band={band} />;
  }

  if (isError) {
    return (
      <section className={cn('py-8 md:py-10', band === 'bg-alt' ? 'bg-bg-alt' : 'bg-bg')}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <ErrorState
            title={`Could not load ${section.title}`}
            message="Please try again to load this section."
            onRetry={() => {
              void refetch();
            }}
          />
        </div>
      </section>
    );
  }

  const products = data?.data ?? [];
  if (products.length === 0) {
    return null;
  }

  return <ProductCarousel title={section.title} products={products} band={band} />;
}

export function HomePage() {
  const { data, isLoading, isError, refetch } = useHomeLayout();

  if (isLoading) {
    return (
      <div className="w-full">
        <BannerSkeleton />
        <ProductCarouselSkeleton band="bg-alt" />
        <ProductCarouselSkeleton band="bg" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
        <ErrorState
          title="Could not load homepage"
          message="We could not reach the marketplace API. Please try again."
          onRetry={() => {
            void refetch();
          }}
        />
      </div>
    );
  }

  const supportedSections = (data?.data ?? []).filter((section) =>
    SUPPORTED_BLOCK_TYPES.has(section.type)
  );

  if (supportedSections.length === 0) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
        <EmptyState
          title="No featured sections available"
          description="Browse the full catalogue to explore all available digital keys."
          actionLabel="Browse store"
          actionTo="/store"
        />
      </div>
    );
  }

  return (
    <div className="w-full">
      {supportedSections.map((section, index) => {
        const band = index % 2 === 0 ? 'bg' : 'bg-alt';

        if (section.type === 'banner') {
          return <HomeBannerSection key={section.key} section={section} band={band} />;
        }

        if (section.type === 'product_carousel') {
          return (
            <HomeProductCarouselSection key={section.key} section={section} band={band} />
          );
        }

        return null;
      })}
    </div>
  );
}
