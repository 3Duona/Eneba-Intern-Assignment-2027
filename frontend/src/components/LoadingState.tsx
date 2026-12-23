export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4"
      aria-busy="true"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col overflow-hidden border border-border bg-surface-card"
        >
          <div className="aspect-[3/4] w-full animate-pulse bg-surface-hover/50" />
          <div className="space-y-2 p-3">
            <div className="h-4 w-5/6 animate-pulse bg-surface-hover/50" />
            <div className="h-4 w-2/3 animate-pulse bg-surface-hover/50" />
            <div className="h-3 w-1/3 animate-pulse bg-surface-hover/50" />
            <div className="pt-2">
              <div className="h-6 w-1/2 animate-pulse bg-surface-hover/50" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function OfferListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-busy="true">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col justify-between gap-4 border border-border bg-bg-alt p-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 animate-pulse bg-surface-hover/50" />
            <div className="space-y-2">
              <div className="h-4 w-32 animate-pulse bg-surface-hover/50" />
              <div className="h-3 w-24 animate-pulse bg-surface-hover/50" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="h-6 w-20 animate-pulse bg-surface-hover/50" />
            <div className="h-10 w-32 animate-pulse bg-surface-hover/50" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6" aria-busy="true">
      <div className="mb-6 h-4 w-64 animate-pulse bg-surface-hover/50" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_1fr_320px]">
        <div className="aspect-[3/4] w-full max-w-[220px] animate-pulse bg-surface-hover/50" />
        <div className="space-y-4">
          <div className="h-8 w-3/4 animate-pulse bg-surface-hover/50" />
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="h-14 animate-pulse bg-surface-hover/50" />
            <div className="h-14 animate-pulse bg-surface-hover/50" />
            <div className="h-14 animate-pulse bg-surface-hover/50" />
            <div className="h-14 animate-pulse bg-surface-hover/50" />
          </div>
        </div>
        <div className="h-48 animate-pulse bg-surface-hover/50" />
      </div>
      <div className="mt-8">
        <OfferListSkeleton count={3} />
      </div>
    </div>
  );
}

export function BannerSkeleton({ band = 'bg' }: { band?: 'bg' | 'bg-alt' }) {
  return (
    <section
      className={band === 'bg-alt' ? 'bg-bg-alt py-6 md:py-8' : 'bg-bg py-6 md:py-8'}
      aria-busy="true"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="min-h-[260px] w-full animate-pulse border border-border bg-surface-hover/50 md:min-h-[360px]" />
      </div>
    </section>
  );
}

export function OrdersListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-busy="true">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col justify-between gap-4 border border-border bg-bg-alt p-4 sm:flex-row sm:items-center"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="h-5 w-24 animate-pulse bg-surface-hover/50" />
              <div className="h-5 w-16 animate-pulse bg-surface-hover/50" />
            </div>
            <div className="h-3.5 w-44 animate-pulse bg-surface-hover/50" />
          </div>
          <div className="flex items-center gap-4">
            <div className="h-6 w-20 animate-pulse bg-surface-hover/50" />
            <div className="h-4 w-20 animate-pulse bg-surface-hover/50" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function OrderDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 sm:px-6" aria-busy="true">
      <div className="h-4 w-28 animate-pulse bg-surface-hover/50" />
      <div className="space-y-4 border border-border bg-surface p-5 md:p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="h-8 w-44 animate-pulse bg-surface-hover/50" />
          <div className="h-6 w-16 animate-pulse bg-surface-hover/50" />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="h-10 animate-pulse bg-surface-hover/50" />
          <div className="h-10 animate-pulse bg-surface-hover/50" />
          <div className="h-10 animate-pulse bg-surface-hover/50" />
        </div>
      </div>
      <div className="space-y-3">
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index} className="space-y-3 border border-border bg-bg-alt p-5">
            <div className="h-5 w-52 animate-pulse bg-surface-hover/50" />
            <div className="h-4 w-36 animate-pulse bg-surface-hover/50" />
            <div className="h-12 w-full animate-pulse bg-surface-hover/50" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductCarouselSkeleton({
  band = 'bg-alt',
  count = 5,
}: {
  band?: 'bg' | 'bg-alt';
  count?: number;
}) {
  return (
    <section
      className={band === 'bg-alt' ? 'bg-bg-alt py-8 md:py-10' : 'bg-bg py-8 md:py-10'}
      aria-busy="true"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-4 h-7 w-48 animate-pulse bg-surface-hover/50" />
        <div className="flex gap-4 overflow-hidden pb-2">
          {Array.from({ length: count }).map((_, index) => (
            <div
              key={index}
              className="flex w-[168px] shrink-0 flex-col overflow-hidden border border-border bg-surface-card sm:w-[210px] lg:w-[228px]"
            >
              <div className="aspect-[3/4] w-full animate-pulse bg-surface-hover/50" />
              <div className="space-y-2 p-3">
                <div className="h-4 w-5/6 animate-pulse bg-surface-hover/50" />
                <div className="h-4 w-2/3 animate-pulse bg-surface-hover/50" />
                <div className="h-3 w-1/3 animate-pulse bg-surface-hover/50" />
                <div className="pt-2">
                  <div className="h-6 w-1/2 animate-pulse bg-surface-hover/50" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
