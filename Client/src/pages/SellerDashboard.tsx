import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  TrendingUp,
  Package,
  PowerOff,
  Store,
  ExternalLink,
} from "lucide-react";
import { Header } from "../components/layout/Header";
import { BottomNav } from "../components/layout/BottomNav";
import { EmptyState } from "../components/common/EmptyState";
import { formatPrice, formatDate, getOptimizedImageUrl } from "../utils/helpers";
import {
  getSeller,
  fetchSellerProducts,
  getAuthToken,
  logoutSeller,
  deleteSellerProduct,
  fetchSellerProfile,
} from "../services/api";

type Product = {
  id: string | number;
  name: string;
  images?: string[];
  price?: number;
  views?: number;
  createdAt?: string;
  created_at?: string;
  isActive?: boolean;
};

export function SellerDashboard() {
  const navigate = useNavigate();
  const [seller, setSeller] = useState<any | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const sField = (key1: string, key2?: string) => {
    if (!seller) return undefined;
    return seller[key1] ?? (key2 ? seller[key2] : undefined);
  };

  const shopName = () =>
    sField("shop_name", "shopName") ??
    sField("shopName", "shop_name") ??
    sField("shopName") ??
    "My Shop";

  const sellerId = () =>
    String(seller?.id ?? seller?.seller_id ?? seller?.sellerId ?? "");

  const profileViews = () =>
    sField("profile_views", "profileViews") ?? sField("profileViews") ?? 0;

  const loadProducts = useCallback(async () => {
    try {
      const loggedSeller = getSeller();
      if (!loggedSeller) return;
      const fetched = await fetchSellerProducts(
        String(
          loggedSeller.id ?? loggedSeller.seller_id ?? loggedSeller.sellerId
        )
      );
      const normalized: Product[] = (fetched || []).map((p: any) => ({
        id: p.id ?? p.product_id ?? p._id,
        name: p.name ?? p.title ?? "Unnamed product",
        images: p.images ?? p.photos ?? (p.image ? [p.image] : []),
        price: p.price ?? Number(p.amount ?? 0),
        views: p.views_count ?? p.views ?? p.view_count ?? 0,
        createdAt: p.createdAt ?? p.created_at ?? p.created ?? undefined,
        isActive: (p.isActive ?? p.is_active ?? true) as boolean,
      }));
      setProducts(normalized);
    } catch (err) {
      console.error("Failed fetching seller products", err);
    }
  }, []);

  const loadSellerProfile = useCallback(async () => {
    try {
      const loggedSeller = getSeller();
      if (!loggedSeller) return;
      const id = String(
        loggedSeller.id ?? loggedSeller.seller_id ?? loggedSeller.sellerId
      );
      const profile = await fetchSellerProfile(id);
      // fetchSellerProfile returns either seller object or {} - merge with local stored seller
      const merged = { ...(loggedSeller || {}), ...(profile || {}) };
      setSeller(merged);
    } catch (err) {
      console.error("Failed fetching seller profile", err);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const loggedSeller = getSeller();
      const token = getAuthToken();
      if (!loggedSeller || !token) {
        navigate("/login");
        return;
      }
      // set initial seller from storage immediately for instant UI
      setSeller(loggedSeller);
      // load products and remote profile
      await Promise.all([loadProducts(), loadSellerProfile()]);
      setLoading(false);
    };
    load();

    // Poll every 30 seconds to refresh products and seller profile
    const interval = setInterval(() => {
      loadProducts();
      loadSellerProfile();
    }, 30000);
    return () => clearInterval(interval);
  }, [navigate, loadProducts, loadSellerProfile]);

  const deleteProduct = async (productId: string | number) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await deleteSellerProduct(String(productId));
      setProducts((prev) =>
        prev.filter((p) => String(p.id) !== String(productId))
      );
      alert("Product deleted successfully!");
    } catch (err: any) {
      console.error("Delete failed:", err);
      alert(err?.message || "Failed to delete product");
    }
  };

  const totalViews = products.reduce((sum, p) => sum + (p.views || 0), 0);
  const activeProducts = products.filter((p) => p.isActive).length;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="flex items-center gap-3 text-ink-soft">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-raspberry" />
          <span className="text-sm">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  const stats = [
    {
      label: "Products",
      value: products.length,
      icon: Package,
      classes: "bg-raspberry-soft text-raspberry",
    },
    {
      label: "Active",
      value: activeProducts,
      icon: PowerOff,
      classes: "bg-plum/10 text-plum",
    },
    {
      label: "Product views",
      value: totalViews,
      icon: Eye,
      classes: "bg-marigold/20 text-marigold-dark",
    },
    {
      label: "Profile views",
      value: profileViews(),
      icon: TrendingUp,
      classes: "bg-whatsapp/15 text-whatsapp-dark",
    },
  ];

  return (
    <div className="min-h-screen bg-blush pb-20 sm:pb-0">
      <Header showSearch={false} isAuthenticated={true} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Dashboard Header */}
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-plum">
              Seller dashboard
            </h1>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-soft">
              <Store className="h-4 w-4" />
              {shopName()}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {sellerId() && (
              <Link
                to={`/shop/${sellerId()}`}
                className="hidden items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-ink transition-colors hover:border-raspberry/40 hover:text-raspberry sm:inline-flex"
              >
                <ExternalLink className="h-4 w-4" />
                View shop
              </Link>
            )}
            <button
              onClick={() => {
                // clear auth/seller WITHOUT internal redirect, then navigate to homepage
                logoutSeller(false);
                navigate("/");
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-raspberry/20 bg-raspberry-soft px-4 py-2 text-sm font-medium text-raspberry transition-colors hover:bg-raspberry hover:text-white"
            >
              <PowerOff className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>

        {/* Stats Cards */}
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

        {/* Add Product Button */}
        <div className="mb-6">
          <Link
            to="/seller/product/add"
            className="inline-flex items-center gap-2 rounded-xl bg-raspberry px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-raspberry-dark"
          >
            <Plus className="h-5 w-5" />
            <span>Add new product</span>
          </Link>
        </div>

        {/* Products List */}
        <div>
          <h2 className="mb-4 font-display text-lg font-semibold text-plum">
            My products
          </h2>
          {products.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No products yet"
              message="Add your first product to start selling."
              action={
                <Link
                  to="/seller/product/add"
                  className="inline-flex items-center gap-2 rounded-xl bg-raspberry px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-raspberry-dark"
                >
                  <Plus className="h-4 w-4" />
                  Add your first product
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {products.map((product) => (
                <div
                  key={String(product.id)}
                  className="flex gap-4 rounded-2xl border border-line bg-surface p-3 shadow-sm sm:p-4"
                >
                  {/* Product Image */}
                  <Link
                    to={`/product/${product.id}`}
                    className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-blush sm:h-24 sm:w-24"
                  >
                    <img
                      src={getOptimizedImageUrl(
                        product.images && product.images.length
                          ? product.images[0]
                          : "/placeholder.png",
                        "thumbnail"
                      )}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    {!product.isActive && (
                      <div className="absolute inset-0 flex items-center justify-center bg-plum/50">
                        <span className="text-xs font-semibold text-white">
                          Inactive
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
                      {product.name}
                    </Link>
                    <p className="mt-0.5 font-semibold text-ink">
                      {formatPrice(product.price ?? 0)}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft">
                      <span className="flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" />
                        {product.views ?? 0} views
                      </span>
                      <span>
                        {formatDate(
                          (product.createdAt as string) ??
                            (product.created_at as string) ??
                            new Date().toISOString()
                        )}
                      </span>
                      {!product.isActive && (
                        <span className="rounded-full bg-marigold/25 px-2 py-0.5 text-[10px] font-semibold uppercase text-marigold-dark">
                          Hidden
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2">
                    <Link
                      to={`/seller/product/edit/${product.id}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-raspberry-soft text-raspberry transition-colors hover:bg-raspberry hover:text-white"
                      title="Edit"
                      aria-label={`Edit ${product.name}`}
                    >
                      <Edit className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => deleteProduct(product.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-raspberry-soft text-raspberry transition-colors hover:bg-raspberry hover:text-white"
                      title="Delete"
                      aria-label={`Delete ${product.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
