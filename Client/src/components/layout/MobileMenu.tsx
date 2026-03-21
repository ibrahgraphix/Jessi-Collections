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

  const menuContent = (
    <div className="fixed inset-0 z-[9999]">
      {/* Backdrop - Lightened and less blur to keep content visible */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-[2px] z-[9998] transition-opacity duration-300"
        onClick={onClose}
      ></div>

      {/* Menu Sidebar */}
      <div className="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-[#0a0a0a] shadow-2xl z-[9999] flex flex-col border-l border-[#222] animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#222]">
          <h2 className="text-white font-medium text-lg tracking-wide">Menu</h2>
          <button
            onClick={onClose}
            className="p-2 bg-[#111] hover:bg-[#222] rounded-lg transition-colors border border-[#333]"
          >
            <X className="w-5 h-5 text-gray-300" />
          </button>
        </div>

        {/* Menu Items */}
        <div className="flex-1 overflow-y-auto p-4">
          <nav className="space-y-3">
            {/* Home - Always visible */}
            <Link
              to="/"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-3.5 text-gray-200 hover:text-white bg-[#111] hover:bg-[#1a1a1a] border border-[#222] rounded-xl transition-all"
            >
              <Home className="w-5 h-5 text-gold-500" />
              <span className="font-medium">Home</span>
            </Link>

            {isAuthenticated && (
              <>
                {/* My Shop - Visible if logged in and not a customer, but hide on AdminDashboard view */}
                {!isAdminView && user?.role !== "customer" && (
                  <Link
                    to="/seller/dashboard"
                    onClick={onClose}
                    className="flex items-center gap-3 px-4 py-3.5 text-gray-200 hover:text-white bg-[#111] hover:bg-[#1a1a1a] border border-[#222] rounded-xl transition-all"
                  >
                    <Store className="w-5 h-5 text-gold-500" />
                    <span className="font-medium">My Shop</span>
                  </Link>
                )}

                {/* Admin Dashboard - For Super Admins */}
                {user?.role === "super_admin" && !isAdminView && (
                  <Link
                    to="/admin"
                    onClick={onClose}
                    className="flex items-center gap-3 px-4 py-3.5 text-gray-200 hover:text-white bg-[#111] hover:bg-[#1a1a1a] border border-[#222] rounded-xl transition-all"
                  >
                    <ShieldCheck className="w-5 h-5 text-purple-500" />
                    <span className="font-medium">Admin Panel</span>
                  </Link>
                )}

                {/* Divider */}
                <div className="border-t border-[#222] my-4"></div>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3.5 text-red-500 hover:text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl transition-all font-medium"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </>
            )}
          </nav>
        </div>

        {/* Footer */}
        <div className="border-t border-[#222] p-6 bg-[#050505]">
          <div className="text-center">
            <p className="font-bold text-lg text-gold-500 tracking-wide mb-1">
              Jessi Collections
            </p>
            <p className="text-xs text-gray-500">Get your quality products</p>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(menuContent, document.body);
}
