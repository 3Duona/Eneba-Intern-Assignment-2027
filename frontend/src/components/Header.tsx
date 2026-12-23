import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { LogOut, Package, Search, ShoppingCart, User as UserIcon, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { logoutRequest } from '@/features/auth/api';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth';
import { useCartStore } from '@/stores/cart';

const QUICK_NAV_LINKS = [
  { label: 'Store', to: '/store', platform: null },
  { label: 'PC', to: '/store?platform=pc', platform: 'pc' },
  { label: 'PlayStation 5', to: '/store?platform=playstation-5', platform: 'playstation-5' },
  { label: 'Xbox Series X|S', to: '/store?platform=xbox-series-x-s', platform: 'xbox-series-x-s' },
  { label: 'Nintendo Switch', to: '/store?platform=nintendo-switch', platform: 'nintendo-switch' },
];

export function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const urlQuery = location.pathname === '/store' ? (searchParams.get('q') ?? '') : '';
  const [searchTerm, setSearchTerm] = useState(urlQuery);
  const [loggingOut, setLoggingOut] = useState(false);

  const cartCount = useCartStore((state) => state.offerIds.length);

  useEffect(() => {
    if (location.pathname === '/store') {
      setSearchTerm(searchParams.get('q') ?? '');
    }
  }, [location.pathname, searchParams]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed) {
      navigate(`/store?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/store');
    }
  }

  function clearSearch() {
    setSearchTerm('');
    if (location.pathname === '/store') {
      const next = new URLSearchParams(searchParams);
      next.delete('q');
      next.delete('page');
      const qs = next.toString();
      navigate(qs ? `/store?${qs}` : '/store');
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutRequest();
    } catch {
      // Clear local auth even if token was already revoked/expired
    } finally {
      clearAuth();
      queryClient.removeQueries({ queryKey: ['auth'] });
      queryClient.removeQueries({ queryKey: ['orders'] });
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-bg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 text-lg font-extrabold tracking-tight text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-strong"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center bg-accent text-accent-foreground"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
              <path d="M4 4h7v7H4V4zm9 0h7v7h-7V4zM4 13h7v7H4v-7zm9 3.5L16.5 13 20 16.5 16.5 20 13 16.5z" />
            </svg>
          </span>
          <span>KeyVault</span>
        </Link>

        {/* Desktop Search */}
        <form
          onSubmit={submitSearch}
          role="search"
          aria-label="Search games"
          className="hidden flex-1 max-w-xl items-center border border-border-strong bg-transparent md:flex"
        >
          <Search className="ml-3 h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
          <input
            id="header-search-desktop"
            name="q"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search for games, keys, or platforms..."
            aria-label="Search games"
            className="h-10 w-full bg-transparent px-3 text-sm text-text placeholder:text-text-placeholder focus:outline-none"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="p-2 text-text-muted hover:text-text"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="submit"
            className="h-10 shrink-0 border-l border-border-strong px-4 text-xs font-bold uppercase tracking-wider text-text hover:bg-text/10"
          >
            Search
          </button>
        </form>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            to="/cart"
            aria-label={cartCount > 0 ? `Shopping cart (${cartCount} items)` : 'Shopping cart'}
            className="relative flex h-10 w-10 items-center justify-center border border-border text-text hover:border-border-strong hover:bg-text/10"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[11px] font-extrabold text-text tabular-nums">
                {cartCount}
              </span>
            )}
          </Link>

          {token ? (
            <div className="flex items-center gap-2">
              <Link
                to="/orders"
                aria-label="My Orders"
                className="inline-flex h-10 items-center justify-center gap-1.5 border border-border px-2.5 text-xs font-bold text-text hover:border-border-strong hover:bg-text/10 sm:px-3"
              >
                <Package className="h-4 w-4 text-mint sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Orders</span>
              </Link>
              <span
                className="hidden items-center gap-1.5 text-xs font-semibold text-text-subtle lg:inline-flex"
                data-testid="user-name"
              >
                <UserIcon className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
                <span className="max-w-[120px] truncate">{user?.name ?? 'Account'}</span>
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                disabled={loggingOut}
                aria-label={loggingOut ? 'Signing out' : 'Logout'}
                className="h-10 px-3"
              >
                <LogOut className="h-3.5 w-3.5 sm:mr-1" aria-hidden="true" />
                <span className="hidden sm:inline">{loggingOut ? 'Signing out...' : 'Logout'}</span>
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                to="/login"
                className="px-2 py-2 text-xs font-bold text-text hover:text-accent sm:px-2.5 sm:text-sm"
              >
                Sign in
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm" className="h-9 px-3 sm:h-10 sm:px-4">
                  Register
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Search Row */}
      <div className="border-t border-border/40 bg-bg px-4 py-2.5 md:hidden">
        <form
          onSubmit={submitSearch}
          role="search"
          aria-label="Search games"
          className="flex items-center border border-border-strong bg-transparent"
        >
          <Search className="ml-3 h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
          <input
            id="header-search-mobile"
            name="q"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search games..."
            aria-label="Search games"
            className="h-9 w-full bg-transparent px-2.5 text-sm text-text placeholder:text-text-placeholder focus:outline-none"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="p-2 text-text-muted hover:text-text"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="submit"
            className="h-9 shrink-0 border-l border-border-strong px-3 text-xs font-bold uppercase tracking-wider text-text hover:bg-text/10"
          >
            Go
          </button>
        </form>
      </div>

      {/* Desktop Sub-Navigation */}
      <nav
        aria-label="Catalogue quick links"
        className="hidden border-t border-border/50 bg-bg-alt md:block"
      >
        <div className="mx-auto flex h-11 max-w-7xl items-center gap-6 px-4 text-xs font-semibold sm:px-6">
          {QUICK_NAV_LINKS.map((item) => {
            const currentPlatform = searchParams.get('platform');
            const isActive =
              location.pathname === '/store' &&
              (item.platform === null
                ? !currentPlatform
                : currentPlatform === item.platform);

            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'transition-colors',
                  isActive ? 'text-accent' : 'text-text-subtle hover:text-accent'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
