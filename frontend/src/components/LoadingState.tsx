export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" aria-busy="true">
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6" aria-busy="true">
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
