import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, CheckCircle2, Globe, KeyRound, Layers, Monitor, ShoppingCart, Tag } from 'lucide-react';
import { ApiError } from '@/api/client';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { ProductDetailSkeleton } from '@/components/LoadingState';
import { OfferRow } from '@/components/OfferRow';
import { PriceTag } from '@/components/PriceTag';
import { ProductImage } from '@/components/ProductImage';
import { Button } from '@/components/ui/button';
import { useProduct } from '@/features/product/api';
import { useCartStore } from '@/stores/cart';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const productQuery = useProduct(slug);
  const offerIds = useCartStore((state) => state.offerIds);
  const addOffer = useCartStore((state) => state.addOffer);
  const [cartNotice, setCartNotice] = useState<{
    tone: 'success' | 'info' | 'danger';
    message: string;
  } | null>(null);

  useEffect(() => {
    setCartNotice(null);
  }, [slug]);

  if (productQuery.isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (productQuery.isError) {
    if (productQuery.error instanceof ApiError && productQuery.error.status === 404) {
      return (
        <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
          <EmptyState
            title="Product not found"
            description="This product may have been removed or is no longer available."
            actionLabel="Browse store"
            actionTo="/store"
          />
        </div>
      );
    }

    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
        <ErrorState
          message={
            productQuery.error instanceof Error
              ? productQuery.error.message
              : 'Unable to load product details.'
          }
          onRetry={() => productQuery.refetch()}
        />
      </div>
    );
  }

  const product = productQuery.data?.data;
  if (!product) {
    return null;
  }

  const bestOffer = product.offers.find((offer) => offer.in_stock) ?? null;
  const bestOfferInCart = bestOffer ? offerIds.includes(bestOffer.id) : false;

  function handleAddToCart(offerId: number) {
    const result = addOffer(offerId);
    if (result === 'added') {
      setCartNotice({ tone: 'success', message: 'Added to cart.' });
    } else if (result === 'exists') {
      setCartNotice({ tone: 'info', message: 'Already in cart.' });
    } else {
      setCartNotice({ tone: 'danger', message: 'Cart is full (max 20 items).' });
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
        <Link to="/store" className="hover:text-text">
          Store
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/store?platform=${encodeURIComponent(product.platform.slug)}`}
          className="hover:text-text"
        >
          {product.platform.name}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate font-semibold text-text">{product.title}</span>
      </nav>

      {/* Top 3-zone grid */}
      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[220px_1fr_320px]">
        <div className="mx-auto w-full max-w-[220px] overflow-hidden border border-border-card bg-surface-card aspect-[3/4] lg:mx-0">
          <ProductImage src={product.image_url} alt={product.title} />
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-text md:text-3xl">
              {product.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-region">
                {bestOffer ? bestOffer.region : 'Digital key'}
              </span>
              <span className="text-text-muted">•</span>
              <span className="text-text-subtle">{product.platform.name}</span>
              <span className="text-text-muted">•</span>
              <Link
                to={`/store?category=${encodeURIComponent(product.category.slug)}`}
                className="text-text-subtle transition-colors hover:text-accent hover:underline"
              >
                {product.category.name}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 border border-border bg-bg-alt p-3.5">
              <Monitor className="mt-0.5 h-5 w-5 shrink-0 text-mint" aria-hidden="true" />
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Platform
                </div>
                <div className="text-sm font-semibold text-text">{product.platform.name}</div>
              </div>
            </div>

            <div className="flex items-start gap-3 border border-border bg-bg-alt p-3.5">
              <Layers className="mt-0.5 h-5 w-5 shrink-0 text-mint" aria-hidden="true" />
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Category
                </div>
                <Link
                  to={`/store?category=${encodeURIComponent(product.category.slug)}`}
                  className="text-sm font-semibold text-text transition-colors hover:text-accent hover:underline"
                >
                  {product.category.name}
                </Link>
              </div>
            </div>

            <div className="flex items-start gap-3 border border-border bg-bg-alt p-3.5">
              <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-mint" aria-hidden="true" />
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Delivery
                </div>
                <div className="text-sm font-semibold text-text">Instant digital key</div>
              </div>
            </div>

            <div className="flex items-start gap-3 border border-border bg-bg-alt p-3.5">
              <Globe className="mt-0.5 h-5 w-5 shrink-0 text-mint" aria-hidden="true" />
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Region
                </div>
                <div className="text-sm font-semibold text-region">
                  {bestOffer ? bestOffer.region : 'Check offers'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Elevated Buy Box */}
        <aside className="border border-border bg-surface-elevated p-5 lg:sticky lg:top-32">
          {bestOffer ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-mint">
                  Featured offer
                </span>
                <span className="font-semibold text-text-subtle">{bestOffer.seller.name}</span>
              </div>

              <PriceTag
                priceCents={bestOffer.price.amount_cents}
                listPriceCents={product.list_price.amount_cents}
                currency={bestOffer.price.currency}
                size="lg"
              />

              <div className="flex items-center gap-2 text-xs text-text-subtle">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                <span>In stock • {bestOffer.region} activation</span>
              </div>

              {bestOfferInCart ? (
                <Link to="/cart" className="block">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full border-success text-success hover:bg-success/10"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    In cart — View cart
                  </Button>
                </Link>
              ) : (
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full"
                  onClick={() => handleAddToCart(bestOffer.id)}
                >
                  <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                  Add to cart
                </Button>
              )}

              {product.offers.length > 1 && (
                <a
                  href="#offers"
                  className="block text-center text-xs font-bold text-accent hover:underline"
                >
                  Compare all {product.offers.length} offers
                </a>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-muted">
                <Tag className="h-4 w-4" aria-hidden="true" />
                Sold out
              </div>
              <p className="text-sm text-text-subtle">
                All offers for this title are currently out of stock.
              </p>
              <Link to="/store" className="block">
                <Button variant="outline" className="w-full">
                  Browse other games
                </Button>
              </Link>
            </div>
          )}
        </aside>
      </section>

      {cartNotice && (
        <div
          role="status"
          className={`flex flex-wrap items-center justify-between gap-3 border px-4 py-3 text-sm text-text ${
            cartNotice.tone === 'danger'
              ? 'border-danger bg-danger/10'
              : cartNotice.tone === 'success'
                ? 'border-success/70 bg-surface-card'
                : 'border-mint/60 bg-surface-card'
          }`}
        >
          <span>{cartNotice.message}</span>
          <Link to="/cart" className="text-xs font-bold uppercase tracking-wider text-accent hover:underline">
            View cart
          </Link>
        </div>
      )}

      {/* Offers Comparison */}
      <section id="offers" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-text md:text-2xl">
            Offers ({product.offers.length})
          </h2>
        </div>

        {product.offers.length === 0 ? (
          <EmptyState
            title="No active offers"
            description="There are currently no seller offers listed for this product."
            actionLabel="Browse store"
            actionTo="/store"
          />
        ) : (
          <div className="space-y-3">
            {product.offers.map((offer) => (
              <OfferRow
                key={offer.id}
                offer={offer}
                listPriceCents={product.list_price.amount_cents}
                featured={bestOffer?.id === offer.id}
                inCart={offerIds.includes(offer.id)}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        )}
      </section>

      {/* Description */}
      <section className="space-y-3 border border-border bg-bg-alt p-6">
        <h2 className="text-xl font-bold tracking-tight text-text">About this game</h2>
        <p className="whitespace-pre-line text-sm leading-relaxed text-text-subtle">
          {product.description}
        </p>
      </section>
    </div>
  );
}
