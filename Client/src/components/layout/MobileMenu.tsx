import { X, Home, Store, LogOut, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { logoutSeller } from "../../services/api";
import { createPortal } from "react-dom";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  isAuthenticated?: boolean;
  isAdminView?: boolean;
  user?: any;
}

export function MobileMenu({
  isOpen,
  onClose,
  isAuthenticated = false,
  isAdminView = false,
  user,
}: MobileMenuProps) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleLogout = () => {
    logoutSeller(false);
    alert("Logged out successfully!");
    onClose();
    navigate("/"); // redirect to homepage
    window.location.reload(); // Refresh to clear state reliably
  };

  const itemClass =
    "flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3.5 text-ink transition-colors hover:border-raspberry/40 hover:bg-blush";

  const menuContent = (
    <div className="fixed inset-0 z-[9999]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 z-[9998] bg-plum/40 backdrop-blur-[2px] transition-opacity duration-300"
        onClick={onClose}
      ></div>

      {/* Menu Sidebar */}
      <div className="absolute right-0 top-0 z-[9999] flex h-full w-80 max-w-[85vw] animate-slide-in-right flex-col border-l border-line bg-surface shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line p-4">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Menu</h2>
            <p className="text-xs text-ink-soft">Jessi Collections</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg bg-blush p-2 text-ink-soft transition-colors hover:bg-raspberry-soft hover:text-raspberry"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Menu Items */}
        <div className="flex-1 overflow-y-auto p-4">
          <nav className="space-y-3">
            {/* Home - Always visible */}
            <Link to="/" onClick={onClose} className={itemClass}>
              <Home className="h-5 w-5 text-raspberry" />
              <span className="font-medium">Home</span>
            </Link>

            {isAuthenticated && (
              <>
                {/* My Shop - Visible if logged in and not a customer, but hide on AdminDashboard view */}
                {!isAdminView && user?.role !== "customer" && (
                  <Link to="/seller/dashboard" onClick={onClose} className={itemClass}>
                    <Store className="h-5 w-5 text-raspberry" />
                    <span className="font-medium">My shop</span>
                  </Link>
                )}

                {/* Admin Dashboard - For Super Admins */}
                {user?.role === "super_admin" && !isAdminView && (
                  <Link to="/admin" onClick={onClose} className={itemClass}>
                    <ShieldCheck className="h-5 w-5 text-plum" />
                    <span className="font-medium">Admin panel</span>
                  </Link>
                )}

                {/* Divider */}
                <div className="my-4 border-t border-line"></div>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl border border-raspberry/20 bg-raspberry-soft px-4 py-3.5 font-medium text-raspberry transition-colors hover:bg-raspberry hover:text-white"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Log out</span>
                </button>
              </>
            )}
          </nav>
        </div>

        {/* Footer */}
        <div className="border-t border-line bg-blush p-6">
          <div className="text-center">
            <p className="mb-1 font-display text-lg font-bold tracking-wide text-plum">
              Jessi Collections
            </p>
            <p className="text-xs text-ink-soft">Get your quality products</p>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(menuContent, document.body);
}
