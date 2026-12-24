import { Search, PlusCircle, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { ThemeToggle } from '../common/ThemeToggle';

export function BottomNav() {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const itemClass = (active: boolean) =>
    `flex flex-col items-center gap-1 rounded-lg p-2 transition-colors ${
      active ? 'text-raspberry' : 'text-plum/60 hover:text-plum'
    }`;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-surface px-4 py-2 shadow-[0_-2px_12px_rgba(42,15,46,0.06)] sm:hidden">
      <div className="mx-auto flex max-w-md items-center justify-around">
        {/* Brand logo -> home */}
        <Link to="/" className="flex items-center p-1" aria-label="Jessi Collections home">
          <img
            src="/logo.png"
            alt="Jessi Collections"
            className="h-9 w-9 rounded-xl object-cover"
          />
        </Link>

        <Link to="/?search=true" className={itemClass(false)} aria-label="Search">
          <Search className="h-6 w-6" />
          <span className="text-[11px] font-medium">Search</span>
        </Link>

        <Link
          to="/seller/product/add"
          className="-mt-6 flex flex-col items-center gap-0.5 rounded-full bg-raspberry px-4 py-1.5 text-white shadow-lg shadow-raspberry/30"
          aria-label="Sell"
        >
          <PlusCircle className="h-7 w-7" />
          <span className="text-[11px] font-semibold">Sell</span>
        </Link>

        <Link
          to="/seller/dashboard"
          className={itemClass(isActive('/seller/dashboard'))}
          aria-label="Account"
        >
          <User className="h-6 w-6" />
          <span className="text-[11px] font-medium">Account</span>
        </Link>

        <ThemeToggle className="p-1.5" />
      </div>
    </nav>
  );
}
