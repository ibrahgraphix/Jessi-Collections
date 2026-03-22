import { Search, Menu, Store, LogIn, UserPlus } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { MobileMenu } from "./MobileMenu";
import { ArrowLeft } from "lucide-react";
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
      <header className="bg-[#0a0a0a] shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo or Title */}
            {title ? (
              <div className="flex items-center gap-4">
                <Link
                  to="/"
                  className="p-2 hover:bg-[#050505] rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-6 h-6 text-white" />
                </Link>
                <div className="text-white font-medium text-lg">{title}</div>
              </div>
            ) : (
              <Link to="/" className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-gold-500 to-gold-700 rounded-lg flex items-center justify-center">
                  <Store className="w-6 h-6 text-black" />
                </div>
                <div className="flex flex-col">
                  <div className="text-white text-sm sm:text-base font-semibold">Jessi Collections</div>
                  <div className="text-[10px] sm:text-xs text-gray-400">Lets talk about fashion</div>
                </div>
              </Link>
            )}

            {/* Auth Buttons & Menu */}
            <div className="flex items-center gap-2">
              {showAuthButtons && (
                <>
                  <Link
                    to="/login"
                    className="hidden sm:flex items-center gap-2 px-4 py-2 text-white hover:bg-[#050505] rounded-lg transition-colors"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Login</span>
                  </Link>
                  <Link
                    to="/signup"
                    className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gold-600 text-black hover:bg-gold-700 rounded-lg transition-colors"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Sign Up</span>
                  </Link>
                  {/* Mobile Auth Buttons */}
                  <Link
                    to="/login"
                    className="sm:hidden p-2 hover:bg-[#050505] rounded-lg transition-colors"
                    title="Login"
                  >
                    <LogIn className="w-5 h-5 text-white" />
                  </Link>
                  <Link
                    to="/signup"
                    className="sm:hidden p-2 bg-gold-600 text-black hover:bg-gold-700 rounded-lg transition-colors"
                    title="Sign Up"
                  >
                    <UserPlus className="w-5 h-5" />
                  </Link>
                </>
              )}
              <button
                onClick={() => setIsMenuOpen(true)}
                className="p-2 hover:bg-[#050505] rounded-lg transition-colors"
              >
                <Menu className="w-6 h-6 text-gold-500" />
              </button>
            </div>
          </div>

          {/* Search */}
          {showSearch && onSearchChange && (
            <div className="pb-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-transparent"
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
