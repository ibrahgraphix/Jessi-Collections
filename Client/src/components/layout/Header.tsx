import { Search, Menu, LogIn, UserPlus, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "../common/ThemeToggle";
import { useAuth } from "../../context/authContext";

interface HeaderProps {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  showSearch?: boolean;
  showAuthButtons?: boolean;
  isAuthenticated?: boolean;
  isAdminView?: boolean;
  title?: string;
}

export function Header({
  searchQuery = "",
  onSearchChange,
  showSearch = true,
  showAuthButtons = false,
  isAuthenticated = false,
  isAdminView = false,
  title,
}: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user } = useAuth();

  return (
    <>
      <header className="sticky top-0 z-40 bg-plum text-white shadow-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-3">
            {/* Logo or Title */}
            {title ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/"
                  className="rounded-lg p-2 text-white/80 transition-colors hover:bg-surface/10 hover:text-white"
                  aria-label="Back to home"
                >
                  <ArrowLeft className="h-6 w-6" />
                </Link>
                <div className="font-display text-lg font-semibold">{title}</div>
              </div>
            ) : (
              <Link to="/" className="flex items-center gap-2.5">
                <img
                  src="/logo.png"
                  alt="Jessi Collections"
                  className="h-10 w-10 rounded-xl object-cover"
                />
                <div className="flex flex-col leading-tight">
                  <span className="font-display text-base font-bold tracking-tight sm:text-lg">
                    Jessi Collections
                  </span>
                  <span className="hidden text-[11px] text-white/60 sm:block">
                    Let&apos;s talk about fashion
                  </span>
                </div>
              </Link>
            )}

            {/* Auth Buttons & Menu */}
            <div className="flex items-center gap-2">
              {showAuthButtons && (
                <>
                  <Link
                    to="/login"
                    className="hidden items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white/90 transition-colors hover:bg-surface/10 hover:text-white sm:flex"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Login</span>
                  </Link>
                  <Link
                    to="/signup"
                    className="hidden items-center gap-2 rounded-lg bg-raspberry px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-raspberry-dark sm:flex"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>Sign up</span>
                  </Link>
                  {/* Mobile Auth Buttons */}
                  <Link
                    to="/login"
                    className="rounded-lg p-2 text-white/90 transition-colors hover:bg-surface/10 sm:hidden"
                    title="Login"
                    aria-label="Login"
                  >
                    <LogIn className="h-5 w-5" />
                  </Link>
                  <Link
                    to="/signup"
                    className="rounded-lg bg-raspberry p-2 text-white transition-colors hover:bg-raspberry-dark sm:hidden"
                    title="Sign up"
                    aria-label="Sign up"
                  >
                    <UserPlus className="h-5 w-5" />
                  </Link>
                </>
              )}
              <ThemeToggle variant="plum" />
              <button
                onClick={() => setIsMenuOpen(true)}
                className="rounded-lg p-2 text-white/90 transition-colors hover:bg-surface/10 hover:text-white"
                aria-label="Open menu"
              >
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Search */}
          {showSearch && onSearchChange && (
            <div className="pb-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-white/50" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full rounded-full border border-white/15 bg-surface/10 py-2.5 pl-10 pr-4 text-white placeholder-white/50 backdrop-blur-sm transition-colors focus:border-raspberry focus:bg-surface/15 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        isAuthenticated={isAuthenticated}
        isAdminView={isAdminView}
        user={user}
      />
    </>
  );
}
