import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { ProductGridSkeleton } from '@/components/LoadingState';
import { ProductCard } from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFilters, useProducts, type ProductQueryParams } from '@/features/store/api';
import { formatMoney } from '@/lib/formatMoney';
import { cn } from '@/lib/utils';

function parsePositiveInt(value: string | null): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0) return undefined;
  return parsed;
}

function centsToEuroInput(cents: number | undefined): string {
  if (cents === undefined) return '';
  return (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2);
}

export function StorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const q = searchParams.get('q')?.trim() || '';
  const platform = searchParams.get('platform')?.trim() || '';
  const category = searchParams.get('category')?.trim() || '';
  const minPriceCents = parsePositiveInt(searchParams.get('min_price'));
  const maxPriceCents = parsePositiveInt(searchParams.get('max_price'));
  const sort = searchParams.get('sort')?.trim() || '';
  const pageParam = parsePositiveInt(searchParams.get('page'));
  const page = pageParam && pageParam >= 1 ? pageParam : 1;

  const [minInput, setMinInput] = useState(() => centsToEuroInput(minPriceCents));
  const [maxInput, setMaxInput] = useState(() => centsToEuroInput(maxPriceCents));
  const [priceError, setPriceError] = useState<string | null>(null);

  useEffect(() => {
    setMinInput(centsToEuroInput(minPriceCents));
    setPriceError(null);
  }, [minPriceCents, q]);

  useEffect(() => {
    setMaxInput(centsToEuroInput(maxPriceCents));
    setPriceError(null);
  }, [maxPriceCents, q]);

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileFiltersOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileFiltersOpen]);

  const queryParams: ProductQueryParams = {
    ...(q ? { q } : {}),
    ...(platform ? { platform } : {}),
    ...(category ? { category } : {}),
    ...(minPriceCents !== undefined ? { min_price: minPriceCents } : {}),
    ...(maxPriceCents !== undefined ? { max_price: maxPriceCents } : {}),
    ...(sort ? { sort } : {}),
    page,
    per_page: 12,
  };

  const productsQuery = useProducts(queryParams);
  const filtersQuery = useFilters();

  const platforms = filtersQuery.data?.data.platforms ?? [];
  const categories = filtersQuery.data?.data.categories ?? [];
  const priceRange = filtersQuery.data?.data.price_range;

  function updateParams(mutator: (next: URLSearchParams) => void, resetPage = true) {
    const next = new URLSearchParams(searchParams);
    mutator(next);
    if (resetPage) {
      next.delete('page');
    }
    setSearchParams(next);
  }

  function handlePlatformChange(slug: string) {
    updateParams((next) => {
      if (slug) {
        next.set('platform', slug);
      } else {
        next.delete('platform');
      }
    });
    setMobileFiltersOpen(false);
  }

  function handleCategoryChange(slug: string) {
    updateParams((next) => {
      if (slug) {
        next.set('category', slug);
      } else {
        next.delete('category');
      }
    });
    setMobileFiltersOpen(false);
  }

  function handlePriceSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const minVal = minInput.trim();
    const maxVal = maxInput.trim();
    const parsedMin = minVal !== '' ? Number(minVal) : null;
    const parsedMax = maxVal !== '' ? Number(maxVal) : null;

    if (
      parsedMin !== null &&
      parsedMax !== null &&
      Number.isFinite(parsedMin) &&
      Number.isFinite(parsedMax) &&
      parsedMin > parsedMax
    ) {
      setPriceError('Min price cannot exceed max price.');
      return;
    }

    setPriceError(null);
    updateParams((next) => {
      if (parsedMin !== null && Number.isFinite(parsedMin) && parsedMin >= 0) {
        next.set('min_price', String(Math.round(parsedMin * 100)));
      } else {
        next.delete('min_price');
      }

      if (parsedMax !== null && Number.isFinite(parsedMax) && parsedMax >= 0) {
        next.set('max_price', String(Math.round(parsedMax * 100)));
      } else {
        next.delete('max_price');
      }
    });
    setMobileFiltersOpen(false);
  }

  function handleSortChange(nextSort: string) {
    updateParams((next) => {
      if (!nextSort || (nextSort === 'popular' && !q)) {
        next.delete('sort');
      } else {
        next.set('sort', nextSort);
      }
    });
  }

  function clearAllFilters() {
    setMinInput('');
    setMaxInput('');
    setPriceError(null);
    setSearchParams(new URLSearchParams());
    setMobileFiltersOpen(false);
  }

  function goToPage(targetPage: number) {
    updateParams((next) => {
      if (targetPage <= 1) {
        next.delete('page');
      } else {
        next.set('page', String(targetPage));
      }
    }, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const hasActiveFilters = Boolean(
    q || platform || category || minPriceCents !== undefined || maxPriceCents !== undefined
  );
  const activeSidebarFilterCount =
    (platform ? 1 : 0) +
    (category ? 1 : 0) +
    (minPriceCents !== undefined || maxPriceCents !== undefined ? 1 : 0);

  function renderFilterPanel(idPrefix: string) {
    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-text">Platform</h3>
          {filtersQuery.isLoading ? (
            <div className="space-y-2" aria-busy="true">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-9 animate-pulse bg-surface-hover/50" />
              ))}
            </div>
          ) : filtersQuery.isError ? (
            <div className="space-y-2 border border-danger/50 bg-danger/10 p-3 text-xs text-text">
              <p>Could not load platform filters.</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => filtersQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : (
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => handlePlatformChange('')}
                className={cn(
                  'flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors',
                  !platform
                    ? 'bg-accent font-bold text-accent-foreground'
                    : 'text-text-subtle hover:bg-surface-hover hover:text-text'
                )}
              >
                <span>All platforms</span>
              </button>
              {platforms.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => handlePlatformChange(item.slug)}
                  className={cn(
                    'flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors',
                    platform === item.slug
                      ? 'bg-accent font-bold text-accent-foreground'
                      : 'text-text-subtle hover:bg-surface-hover hover:text-text'
                  )}
                >
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3 border-t border-border pt-5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-text">Genre</h3>
          {filtersQuery.isLoading ? (
            <div className="space-y-2" aria-busy="true">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-9 animate-pulse bg-surface-hover/50" />
              ))}
            </div>
          ) : filtersQuery.isError ? (
            <div className="space-y-2 border border-danger/50 bg-danger/10 p-3 text-xs text-text">
              <p>Could not load genre filters.</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => filtersQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : (
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => handleCategoryChange('')}
                className={cn(
                  'flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors',
                  !category
                    ? 'bg-accent font-bold text-accent-foreground'
                    : 'text-text-subtle hover:bg-surface-hover hover:text-text'
                )}
              >
                <span>All genres</span>
              </button>
              {categories.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => handleCategoryChange(item.slug)}
                  className={cn(
                    'flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors',
                    category === item.slug
                      ? 'bg-accent font-bold text-accent-foreground'
                      : 'text-text-subtle hover:bg-surface-hover hover:text-text'
                  )}
                >
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handlePriceSubmit} className="space-y-3 border-t border-border pt-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-text">Price (EUR)</h3>
            {priceRange && priceRange.max_cents > 0 && (
              <span className="text-[11px] text-text-muted tabular-nums">
                {formatMoney(priceRange.min_cents)} – {formatMoney(priceRange.max_cents)}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label htmlFor={`${idPrefix}-min-price`} className="text-xs text-text-muted">
                Min
              </Label>
              <Input
                id={`${idPrefix}-min-price`}
                name="min_price"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                placeholder="0"
                value={minInput}
                onChange={(e) => {
                  setMinInput(e.target.value);
                  if (priceError) setPriceError(null);
                }}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`${idPrefix}-max-price`} className="text-xs text-text-muted">
                Max
              </Label>
              <Input
                id={`${idPrefix}-max-price`}
                name="max_price"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                placeholder="100"
                value={maxInput}
                onChange={(e) => {
                  setMaxInput(e.target.value);
                  if (priceError) setPriceError(null);
                }}
              />
            </div>
          </div>

          {priceError && (
            <p role="alert" className="text-xs font-medium text-danger">
              {priceError}
            </p>
          )}

          <Button type="submit" variant="outline" size="sm" className="w-full">
            Apply price
          </Button>
        </form>

        {hasActiveFilters && (
          <div className="border-t border-border pt-4">
            <Button variant="ghost" size="sm" onClick={clearAllFilters} className="w-full">
              Clear all filters
            </Button>
          </div>
        )}
      </div>
    );
  }

  const products = productsQuery.data?.data ?? [];
  const meta = productsQuery.data?.meta;
  const sortValue = sort || (q ? '' : 'popular');

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-text md:text-3xl">
            Game Store
          </h1>
          <p className="text-sm text-text-muted tabular-nums">
            {meta
              ? `${meta.total} ${meta.total === 1 ? 'product' : 'products'} found`
              : 'Browse digital keys across platforms'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setMobileFiltersOpen(true)}
            className="h-10 px-2.5 sm:px-3 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filters
            {activeSidebarFilterCount > 0 && (
              <span className="ml-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-mint px-1 text-[10px] font-extrabold text-accent-foreground tabular-nums">
                {activeSidebarFilterCount}
              </span>
            )}
          </Button>

          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <Label htmlFor="store-sort" className="text-xs font-bold uppercase text-text-muted">
              Sort
            </Label>
            <select
              id="store-sort"
              name="sort"
              value={sortValue}
              onChange={(e) => handleSortChange(e.target.value)}
              className="h-10 rounded-none border border-border-strong bg-surface px-2 text-xs font-semibold text-text focus:outline-none sm:px-3 sm:text-sm"
            >
              {q && <option value="">Best match</option>}
              <option value="popular">Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {q && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 border border-border-card/60 bg-surface-card px-3 py-1.5 text-xs font-semibold text-text">
            <span>
              Search: <strong className="text-mint">{q}</strong>
            </span>
            <button
              type="button"
              onClick={() =>
                updateParams((next) => {
                  next.delete('q');
                })
              }
              aria-label="Clear search query"
              className="text-text-muted hover:text-text"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </span>
        </div>
      )}

      <div className="flex items-start gap-6">
        <aside className="sticky top-32 hidden w-[260px] shrink-0 border border-border bg-surface p-5 lg:block">
          {renderFilterPanel('desktop')}
        </aside>

        <div className="min-w-0 flex-1 space-y-6">
          {productsQuery.isLoading ? (
            <ProductGridSkeleton count={8} />
          ) : productsQuery.isError ? (
            <ErrorState
              message={
                productsQuery.error instanceof Error
                  ? productsQuery.error.message
                  : 'Unable to load products.'
              }
              onRetry={() => productsQuery.refetch()}
            />
          ) : products.length === 0 ? (
            <EmptyState
              title="No matching games found"
              description="Try adjusting your search query, platform, genre, or price range."
              actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
              onAction={hasActiveFilters ? clearAllFilters : undefined}
            />
          ) : (
            <>
              <div
                aria-busy={productsQuery.isFetching}
                className={cn(
                  'grid grid-cols-2 gap-3 transition-opacity duration-150 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4',
                  productsQuery.isPlaceholderData && productsQuery.isFetching && 'opacity-65'
                )}
              >
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {meta && meta.last_page > 1 && (
                <nav
                  aria-label="Pagination"
                  className="flex items-center justify-between border-t border-border pt-6"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={meta.current_page <= 1}
                    onClick={() => goToPage(meta.current_page - 1)}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Previous
                  </Button>

                  <span className="text-xs font-semibold text-text-subtle tabular-nums">
                    Page {meta.current_page} of {meta.last_page}
                  </span>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={meta.current_page >= meta.last_page}
                    onClick={() => goToPage(meta.current_page + 1)}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div
            className="fixed inset-0 bg-footer/75"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-xs flex-col overflow-y-auto border-r border-border bg-bg p-5">
            <div className="mb-5 flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-text">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1 text-text-muted hover:text-text"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {renderFilterPanel('mobile')}
          </div>
        </div>
      )}
    </div>
  );
}
