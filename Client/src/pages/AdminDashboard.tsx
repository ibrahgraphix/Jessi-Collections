// src/pages/AdminDashboard.tsx
import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Ban,
  Eye,
  Trash2,
  Package,
  Users,
  ShieldCheck,
  RefreshCw,
  Search,
} from "lucide-react";
import { Header } from "../components/layout/Header";
import { EmptyState } from "../components/common/EmptyState";
import { formatPrice, formatDate, getOptimizedImageUrl } from "../utils/helpers";
import {
  fetchAdminAllProducts,
  fetchAdminAllSellers,
  adminBlockSeller,
  adminUnblockSeller,
  adminUnpublishProduct,
  adminDeleteProduct,
  adminUpdateUserRole,
  adminResetUserPassword,
  getSeller as getSellerFromStorage,
  getAuthToken,
} from "../services/api";

type Seller = {
  id: number | string;
  shop_name?: string | null;
  shopName?: string | null;
  bio?: string | null;
  region?: string | null;
  city?: string | null;
  is_blocked?: boolean;
  product_count?: number;
  profile_views?: number;
  phone?: string;
  role?: "customer" | "admin" | "super_admin";
};

type Product = {
  id: string;
  seller_id: string;
  sellerId?: string;
  title?: string;
  name?: string;
  price?: number;
  description?: string;
  isActive?: boolean;
  is_blocked?: boolean;
  views?: number;
  views_count?: number;
  createdAt?: string;
  created_at?: string;
  images?: string[];
};

const SUPER_ADMIN_PHONE = "+255626178632";

export function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"products" | "users">("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const esRef = useRef<EventSource | null>(null);

  // Admin guard: ensure current logged seller is SUPER_ADMIN_PHONE
  useEffect(() => {
    const s = getSellerFromStorage();
    const phone = s?.phone ?? s?.whatsapp_number ?? s?.phone_number ?? null;
    if (String(phone) !== SUPER_ADMIN_PHONE && s?.is_super_admin !== true) {
      alert("Access denied: super admin only");
      navigate("/");
    }
    // otherwise proceed
  }, [navigate]);

  useEffect(() => {
    loadData();

    // open SSE after initial load
    openStream();

    return () => {
      // cleanup EventSource
      if (esRef.current) {
        esRef.current.close();
        esRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [p, s] = await Promise.all([
        fetchAdminAllProducts(),
        fetchAdminAllSellers(),
      ]);
      setProducts(normalizeProducts(p));
      setSellers(normalizeSellers(s));
    } catch (err: any) {
      console.error("Failed to load admin data:", err);
      alert(err?.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }

  function normalizeProducts(raw: any[]): Product[] {
    return (raw || []).map((prod: any) => ({
      id: prod.id,
      seller_id: prod.seller_id,
      title: prod.title ?? prod.name,
      name: prod.title ?? prod.name,
      price: prod.price,
      isActive: prod.is_active ?? prod.isActive ?? true,
      is_blocked: prod.is_blocked ?? prod.isBlocked ?? false,
      views: prod.views_count ?? prod.views ?? 0,
      createdAt: prod.created_at ?? prod.createdAt,
      images:
        prod.images ??
        (prod.product_images
          ? prod.product_images.map((i: any) => i.image_url)
          : []),
    }));
  }

  function normalizeSellers(raw: any[]): Seller[] {
    return (raw || []).map((sl: any) => ({
      id: sl.id,
      shop_name: sl.shop_name ?? sl.shopName,
      shopName: sl.shop_name ?? sl.shopName,
      bio: sl.bio ?? "",
      region: sl.region ?? "",
      city: sl.city ?? "",
      is_blocked: sl.is_blocked ?? sl.isBlocked ?? false,
      product_count: sl.product_count ?? sl.products_count ?? 0,
      profile_views: sl.profile_views ?? sl.profileViews ?? 0,
      phone: sl.phone ?? sl.whatsapp_number ?? null,
      role: sl.role ?? "customer",
    }));
  }

  function openStream() {
    const token = getAuthToken();
    if (!token) return;
    const url = `${
      import.meta.env.VITE_API_BASE || "http://localhost:4000"
    }/api/admin/stream?token=${encodeURIComponent(token)}`;
    try {
      const es = new EventSource(url);
      esRef.current = es;

      es.onmessage = (ev) => {
        try {
          const data = JSON.parse(ev.data);
          // If an error payload arrives, ignore
          if (data?.error) {
            console.warn("admin stream error payload:", data);
            return;
          }
          if (data?.products) {
            setProducts(normalizeProducts(data.products));
          }
          if (data?.sellers) {
            setSellers(normalizeSellers(data.sellers));
          }
        } catch (err) {
          console.error("Failed to parse admin stream message:", err);
        }
      };

      es.onerror = (err) => {
        console.warn("EventSource error:", err);
        // try reconnect logic: EventSource will auto-reconnect by default
      };
    } catch (err) {
      console.error("Failed to open admin stream:", err);
    }
  }

  const blockProduct = async (productId: string) => {
    if (!confirm("Are you sure you want to unpublish this product?")) return;
    try {
      await adminUnpublishProduct(productId);
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, isActive: false } : p))
      );
    } catch (err: any) {
      console.error("Unpublish product error:", err);
      alert(err?.message || "Failed to unpublish product");
    }
  };

  const deleteProduct = async (productId: string) => {
    if (
      !confirm(
        "Are you sure you want to delete this product? This action cannot be undone."
      )
    )
      return;
    try {
      await adminDeleteProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (err: any) {
      console.error("Delete product error:", err);
      alert(err?.message || "Failed to delete product");
    }
  };

  const blockSeller = async (sellerId: number | string) => {
    if (
      !confirm(
        "Are you sure you want to block this seller? They will not be able to list products."
      )
    )
      return;
    try {
      await adminBlockSeller(sellerId);
      setSellers((prev) =>
        prev.map((s) =>
          String(s.id) === String(sellerId) ? { ...s, is_blocked: true } : s
        )
      );
    } catch (err: any) {
      console.error("Block seller error:", err);
      alert(err?.message || "Failed to block seller");
    }
  };

  const unblockSeller = async (sellerId: number | string) => {
    try {
      await adminUnblockSeller(sellerId);
      setSellers((prev) =>
        prev.map((s) =>
          String(s.id) === String(sellerId) ? { ...s, is_blocked: false } : s
        )
      );
    } catch (err: any) {
      console.error("Unblock seller error:", err);
      alert(err?.message || "Failed to unblock seller");
    }
  };

  const handleUpdateRole = async (userId: string | number, newRole: any) => {
    try {
      await adminUpdateUserRole(userId, newRole);
      setSellers((prev) =>
        prev.map((s) =>
          String(s.id) === String(userId) ? { ...s, role: newRole } : s
        )
      );
      alert("Role updated successfully");
    } catch (err: any) {
      alert(err.message || "Failed to update role");
    }
  };

  const handleResetPassword = async (userId: string | number) => {
    const newPassword = prompt("Enter new password for this user:");
    if (!newPassword || newPassword.trim() === "") return;
    try {
      await adminResetUserPassword(userId, newPassword);
      alert("Password reset successfully");
    } catch (err: any) {
      alert(err.message || "Failed to reset password");
    }
  };

  const getSeller = (sellerId: string) => {
    return (
      sellers.find((s) => String(s.id) === String(sellerId)) || {
        shopName: "Unknown",
        shop_name: "Unknown",
      }
    );
  };

  const filteredProducts = products.filter((p) => {
    if (!productSearch) return true;
    const q = productSearch.toLowerCase();
    const seller = getSeller(
      (p.seller_id || p.sellerId) ?? ""
    );
    return (
      (p.title ?? p.name ?? "").toLowerCase().includes(q) ||
      (seller.shopName ?? seller.shop_name ?? "")
        .toLowerCase()
        .includes(q)
    );
  });

  const filteredSellers = sellers.filter((s) => {
    if (!userSearch) return true;
    const q = userSearch.toLowerCase();
    return (
      (s.phone ?? "").toLowerCase().includes(q) ||
      (s.shop_name ?? s.shopName ?? "").toLowerCase().includes(q)
    );
  });

  const stats = [
    {
      label: "Total products",
      value: products.length,
      icon: Package,
      classes: "bg-raspberry-soft text-raspberry",
    },
    {
      label: "Active products",
      value: products.filter((p) => p.isActive).length,
      icon: Eye,
      classes: "bg-plum/10 text-plum",
    },
    {
      label: "Total sellers",
      value: sellers.length,
      icon: Users,
      classes: "bg-marigold/20 text-marigold-dark",
    },
    {
      label: "Blocked sellers",
      value: sellers.filter((s) => s.is_blocked).length,
      icon: Ban,
      classes: "bg-raspberry-soft text-raspberry-dark",
    },
  ];

  const roleBadge = (role?: string) =>
    role === "super_admin"
      ? "bg-plum/10 text-plum"
      : role === "admin"
        ? "bg-marigold/25 text-marigold-dark"
        : "bg-line/60 text-ink-soft";

  return (
    <div className="min-h-screen bg-blush">
      <Header
        showSearch={false}
        isAuthenticated={true}
        showAuthButtons={false}
        isAdminView={true}
        title="Admin dashboard"
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-line bg-surface p-4 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.classes}`}
                >
                  <s.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-ink-soft">{s.label}</p>
                  <p className="font-display text-xl font-bold text-ink">
                    {s.value}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mb-5 flex gap-2">
          {(
            [
              { key: "products", label: "Products", icon: Package },
              { key: "users", label: "Users", icon: Users },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                activeTab === tab.key
                  ? "bg-plum text-white"
                  : "border border-line bg-surface text-ink hover:border-plum/40"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
          <button
            onClick={loadData}
            className="ml-auto flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:border-raspberry/40 hover:text-raspberry"
            title="Refresh"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-4 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input
            type="text"
            placeholder={
              activeTab === "products"
                ? "Search products or shops..."
                : "Search users or shops..."
            }
            value={activeTab === "products" ? productSearch : userSearch}
            onChange={(e) =>
              activeTab === "products"
                ? setProductSearch(e.target.value)
                : setUserSearch(e.target.value)
            }
            className="w-full rounded-full border border-line bg-surface py-2.5 pl-10 pr-4 text-sm text-ink placeholder-ink-soft/60 transition-colors focus:border-raspberry focus:outline-none"
          />
        </div>

        {loading && activeTab === "products" && products.length === 0 && (
          <p className="mb-4 text-sm text-ink-soft">Loading...</p>
        )}
        {loading && activeTab === "users" && sellers.length === 0 && (
          <p className="mb-4 text-sm text-ink-soft">Loading...</p>
        )}

        {/* Products Tab */}
        {activeTab === "products" && (
          <div className="space-y-3">
            {filteredProducts.length === 0 ? (
              <EmptyState
                icon={Package}
                title="No products found"
                message={
                  productSearch
                    ? "Try a different search."
                    : "Products will appear here."
                }
              />
            ) : (
              filteredProducts.map((product) => {
                const seller = getSeller(
                  (product.seller_id || product.sellerId) ?? ""
                );
                return (
                  <div
                    key={product.id}
                    className="flex gap-4 rounded-2xl border border-line bg-surface p-3 shadow-sm sm:p-4"
                  >
                    {/* Product Image */}
                    <Link
                      to={`/product/${product.id}`}
                      className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-blush sm:h-24 sm:w-24"
                    >
                      <img
                        src={getOptimizedImageUrl(
                          (product.images && product.images[0]) ||
                            "/placeholder.png",
                          "thumbnail"
                        )}
                        alt={product.title ?? product.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      {!product.isActive && (
                        <div className="absolute inset-0 flex items-center justify-center bg-plum/50">
                          <span className="text-xs font-semibold text-white">
                            Hidden
                          </span>
                        </div>
                      )}
                    </Link>

                    {/* Product Info */}
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/product/${product.id}`}
                        className="block truncate font-medium text-ink transition-colors hover:text-raspberry"
                      >
                        {product.title ?? product.name}
                      </Link>
                      <p className="mt-0.5 font-semibold text-ink">
                        {formatPrice(product.price ?? 0)}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft">
                        <span>
                          By:{" "}
                          {seller.shopName ?? seller.shop_name ?? "Unknown"}
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" />
                          {product.views ?? product.views_count ?? 0}
                        </span>
                        <span>
                          {formatDate(
                            product.createdAt ?? product.created_at ?? ""
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2">
                      <Link
                        to={`/product/${product.id}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-plum/10 text-plum transition-colors hover:bg-plum hover:text-white"
                        title="View"
                        aria-label="View product"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => blockProduct(product.id)}
                        disabled={!product.isActive}
                        className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                          product.isActive
                            ? "bg-marigold/25 text-marigold-dark hover:bg-marigold/40"
                            : "cursor-not-allowed bg-line/60 text-ink-soft/50"
                        }`}
                        title="Unpublish"
                        aria-label="Unpublish product"
                      >
                        <Ban className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => deleteProduct(product.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-raspberry-soft text-raspberry transition-colors hover:bg-raspberry hover:text-white"
                        title="Delete"
                        aria-label="Delete product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <div className="space-y-3">
            {filteredSellers.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No users found"
                message={
                  userSearch ? "Try a different search." : "Users will appear here."
                }
              />
            ) : (
              filteredSellers.map((user) => (
                <div
                  key={user.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-ink">
                        {user.phone || `User #${user.id}`}
                      </span>
                      <span
                        className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${roleBadge(
                          user.role
                        )}`}
                      >
                        {user.role === "super_admin" && (
                          <ShieldCheck className="h-3 w-3" />
                        )}
                        {user.role}
                      </span>
                      {user.is_blocked && (
                        <span className="rounded-full bg-raspberry px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                          Blocked
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
                      <span>Shop: {user.shopName || user.shop_name || "None"}</span>
                      <span>
                        {user.city}
                        {user.region ? `, ${user.region}` : ""}
                      </span>
                      <span>{user.product_count ?? 0} products</span>
                      <span>ID: {user.id}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {user.is_blocked ? (
                      <button
                        onClick={() => unblockSeller(user.id)}
                        className="rounded-lg border border-whatsapp/40 bg-whatsapp/15 px-3 py-2 text-xs font-semibold text-plum-deep transition-colors hover:bg-whatsapp/25"
                      >
                        Unblock
                      </button>
                    ) : (
                      <button
                        onClick={() => blockSeller(user.id)}
                        className="rounded-lg border border-raspberry/30 bg-raspberry-soft px-3 py-2 text-xs font-semibold text-raspberry transition-colors hover:bg-raspberry hover:text-white"
                      >
                        Block
                      </button>
                    )}
                    <select
                      value={user.role}
                      onChange={(e) =>
                        handleUpdateRole(user.id, e.target.value as any)
                      }
                      className="rounded-lg border border-line bg-surface px-2 py-2 text-xs font-medium text-ink focus:border-raspberry focus:outline-none"
                    >
                      <option value="customer">Customer</option>
                      <option value="admin">Admin</option>
                      <option value="super_admin">Super admin</option>
                    </select>
                    <button
                      onClick={() => handleResetPassword(user.id)}
                      className="rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-ink-soft transition-colors hover:border-raspberry/40 hover:text-raspberry"
                    >
                      Reset pass
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
