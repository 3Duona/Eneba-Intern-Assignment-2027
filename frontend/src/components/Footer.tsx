import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-footer text-text-subtle">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
        <div className="space-y-2">
          <div className="text-base font-extrabold text-text">KeyVault</div>
          <p className="max-w-xs text-xs leading-relaxed text-text-muted">
            Digital game key marketplace demo with instant simulated checkout and key delivery.
          </p>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-text">Store</div>
          <ul className="space-y-1.5 text-xs">
            <li>
              <Link to="/store" className="hover:text-accent">
                All Games
              </Link>
            </li>
            <li>
              <Link to="/store?platform=pc" className="hover:text-accent">
                PC Keys
              </Link>
            </li>
            <li>
              <Link to="/store?platform=playstation-5" className="hover:text-accent">
                PlayStation 5
              </Link>
            </li>
            <li>
              <Link to="/store?platform=xbox-series-x-s" className="hover:text-accent">
                Xbox Series X|S
              </Link>
            </li>
            <li>
              <Link to="/store?platform=nintendo-switch" className="hover:text-accent">
                Nintendo Switch
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-text">Account</div>
          <ul className="space-y-1.5 text-xs">
            <li>
              <Link to="/orders" className="hover:text-accent">
                My Orders
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-accent">
                Shopping Cart
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-accent">
                Sign in
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-accent">
                Create account
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/30">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-4 text-xs text-text-muted sm:flex-row sm:items-center sm:px-6">
          <span>© 2026 KeyVault. Demo marketplace — not affiliated with Eneba.</span>
          <span>Prices shown in EUR.</span>
        </div>
      </div>
    </footer>
  );
}
