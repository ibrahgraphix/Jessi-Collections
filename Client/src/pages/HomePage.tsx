// src/pages/HomePage.tsx
import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  X,
  ArrowDown,
  MapPin,
  RefreshCw,
  SearchX,
} from "lucide-react";
import { Header } from "../components/layout/Header";
import { BottomNav } from "../components/layout/BottomNav";
import { Footer } from "../components/layout/Footer";
import { ProductCard } from "../components/products/ProductCard";
import { ProductGridSkeleton } from "../components/common/Skeleton";
import { EmptyState } from "../components/common/EmptyState";
import { CATEGORIES } from "../data/mockData";
import { FilterOptions } from "../types/index";
import { fetchProducts, getAuthToken } from "../services/api";
import { getOptimizedImageUrl } from "../utils/helpers";

const BATCH_SIZE = 12;

export function HomePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<FilterOptions>({
    category: "All",
    minPrice: "",
    maxPrice: "",
    sortBy: "latest",
  });
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsAuthenticated(!!getAuthToken());
    loadProducts();
  }, []);

  useEffect(() => {
    if (searchParams.get("search") === "true" && searchInputRef.current) {
      searchInputRef.current.focus();
      searchInputRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [searchParams]);

  async function loadProducts() {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProducts();
      setProducts(Array.isArray(data) ? data : data?.products ?? []);
    } catch (err: any) {
      console.error("Failed to fetch products", err);
      setError(err?.message || "Failed to load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  const handleProductClick = (productId: string) => {
    navigate(`/product/${productId}`);
  };

  /* ---------- derived data ---------- */

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      const c = p?.categories?.name || p?.category;
      if (c && String(c) !== "All") set.add(String(c));
    });
    const real = Array.from(set).sort((a, b) => a.localeCompare(b));
    return real.length > 0 ? real : CATEGORIES.filter((c) => c !== "All");
  }, [products]);

  const heroImages = useMemo(
    () =>
      products
        .filter((p) => p?.images?.length > 0)
        .slice(0, 3)
        .map((p) => p.images[0]),
    [products]
  );

  const spotlightSellers = useMemo(() => {
    const map = new Map<string, any>();
    products.forEach((p) => {
      const s = p?.seller;
      const id = s?.id ?? s?.seller_id ?? s?.sellerId;
      if (!id) return;
      const key = String(id);
      if (!map.has(key)) {
        map.set(key, {
          id: key,
          shop_name: s.shop_name ?? s.shopName ?? "Seller",
          city: s.city ?? p.city ?? "",
          region: s.region ?? p.region ?? "",
          product_count: s.product_count ?? s.productCount ?? 0,
          _count: 0,
        });
      }
      map.get(key)._count += 1;
    });
    return Array.from(map.values())
      .map((s) => ({
        ...s,
        product_count: s.product_count || s._count,
      }))
      .sort((a, b) => b.product_count - a.product_count)
      .slice(0, 10);
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.seller?.shop_name?.toLowerCase().includes(q) ||
          p.seller?.shopName?.toLowerCase().includes(q)
      );
    }

    if (filters.category !== "All") {
      list = list.filter(
        (p) =>
          p.categories?.name === filters.category ||
          p.category === filters.category
      );
    }

    if (filters.minPrice)
      list = list.filter((p) => Number(p.price) >= Number(filters.minPrice));
    if (filters.maxPrice)
      list = list.filter((p) => Number(p.price) <= Number(filters.maxPrice));

    if (filters.sortBy === "latest") {
      list.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    } else if (filters.sortBy === "price-low") {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (filters.sortBy === "price-high") {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return list;
  }, [products, searchQuery, filters]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  // Reset batching when filters change
  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [searchQuery, filters]);

  // Infinite scroll sentinel
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasMore) {
          setVisibleCount((c) => c + BATCH_SIZE);
        }
      },
      { rootMargin: "600px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore]);

  const scrollToGrid = useCallback(() => {
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const activeFilterCount =
    (filters.category !== "All" ? 1 : 0) +
    (filters.minPrice ? 1 : 0) +
    (filters.maxPrice ? 1 : 0);

  return (
    <div className="min-h-screen bg-canvas pb-20 sm:pb-0">
      <Header
        showSearch={false}
        showAuthButtons={!isAuthenticated}
        isAuthenticated={isAuthenticated}
      />

      {/* ---------- Hero ---------- */}
      <section className="bg-plum text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-8 sm:px-6 sm:py-10 lg:flex-row lg:justify-between lg:px-8">
          <div className="max-w-xl text-center lg:text-left">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-marigold">
              Tanzanian fashion marketplace
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              Let&apos;s talk about fashion.
            </h1>
            <p className="mt-3 text-sm text-white/70 sm:text-base">
              Discover unique pieces from sellers across Tanzania — chat on
              WhatsApp to buy.
            </p>
            <button
              onClick={scrollToGrid}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-raspberry px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-raspberry-dark"
            >
              Start exploring
              <ArrowDown className="h-4 w-4" />
            </button>
          </div>

          {/* Real product photos */}
          {heroImages.length > 0 && (
            <div className="flex items-end gap-3 sm:gap-4" aria-hidden="true">
              {heroImages.slice(0, 3).map((src, i) => (
                <div
                  key={i}
                  className={`w-24 overflow-hidden rounded-2xl border-2 border-white/20 shadow-xl sm:w-32 lg:w-36 ${
                    i === 1 ? "-translate-y-3" : i === 2 ? "translate-y-1" : ""
                  }`}
                  style={{ aspectRatio: "4/5" }}
                >
                  <img
                    src={getOptimizedImageUrl(src, "thumbnail")}
                    alt=""
                    loading="eager"
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---------- Sticky search + categories ---------- */}
      <div className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 py-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search products or shops..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full border border-line bg-blush/60 py-2.5 pl-10 pr-9 text-sm text-ink placeholder-ink-soft/70 transition-colors focus:border-raspberry focus:bg-surface focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-soft hover:bg-line/60 hover:text-ink"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <button
              onClick={() => setIsFilterOpen((v) => !v)}
              className={`relative flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${
                isFilterOpen || activeFilterCount > 0
                  ? "border-raspberry bg-raspberry-soft text-raspberry"
                  : "border-line bg-surface text-ink hover:border-raspberry/40"
              }`}
              aria-expanded={isFilterOpen}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="hidden sm:inline">Filters</span>
              {activeFilterCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-raspberry text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Category chips */}
          <div className="flex gap-2 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {["All", ...categories].map((cat) => {
              const active = filters.category === cat;
              return (
                <button
                  key={cat}
                  onClick={() =>
                    setFilters((f) => ({ ...f, category: cat }))
                  }
                  className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-plum text-white"
                      : "border border-line bg-surface text-ink hover:border-plum/40 hover:bg-blush"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Filter panel */}
          {isFilterOpen && (
            <div className="grid grid-cols-2 gap-3 border-t border-line py-4 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-soft">
                  Min price (TZS)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={filters.minPrice}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, minPrice: e.target.value }))
                  }
                  className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-raspberry focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-soft">
                  Max price (TZS)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="Any"
                  value={filters.maxPrice}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, maxPrice: e.target.value }))
                  }
                  className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-raspberry focus:outline-none"
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="mb-1 block text-xs font-medium text-ink-soft">
                  Sort by
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      sortBy: e.target.value as FilterOptions["sortBy"],
                    }))
                  }
                  className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-raspberry focus:outline-none"
                >
                  <option value="latest">Latest first</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                </select>
              </div>
              <div className="col-span-2 flex items-end sm:col-span-1">
                <button
                  onClick={() => {
                    setFilters({
                      category: "All",
                      minPrice: "",
                      maxPrice: "",
                      sortBy: "latest",
                    });
                    setSearchQuery("");
                  }}
                  className="w-full rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:border-raspberry/40 hover:text-raspberry"
                >
                  Reset all
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* ---------- Shop spotlight ---------- */}
        {!loading && !error && spotlightSellers.length > 0 && (
          <section className="mb-8" aria-label="Featured shops">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
                  Shop spotlight
                </h2>
                <p className="text-sm text-ink-soft">
                  Meet the sellers behind these pieces
                </p>
              </div>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 lg:grid-cols-5 sm:overflow-visible sm:pb-0">
              {spotlightSellers.map((s) => (
                <Link
                  key={s.id}
                  to={`/shop/${s.id}`}
                  className="group flex w-44 shrink-0 items-center gap-3 rounded-2xl border border-line bg-surface p-3 transition-all hover:border-raspberry/40 hover:shadow-md sm:w-auto"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-raspberry-soft font-display text-lg font-bold text-raspberry">
                    {String(s.shop_name || "S").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink group-hover:text-raspberry">
                      {s.shop_name}
                    </p>
                    <p className="flex items-center gap-1 truncate text-xs text-ink-soft">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {s.city || s.region || "Tanzania"}
                    </p>
                    <p className="text-xs text-ink-soft">
                      {s.product_count}{" "}
                      {s.product_count === 1 ? "item" : "items"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ---------- Products ---------- */}
        <section id="products">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
                {filters.category === "All" ? "New arrivals" : filters.category}
              </h2>
              <p className="text-sm text-ink-soft">
                {loading
                  ? "Loading…"
                  : `${filteredProducts.length} ${
                      filteredProducts.length === 1 ? "product" : "products"
                    }`}
              </p>
            </div>
          </div>

          {loading ? (
            <ProductGridSkeleton />
          ) : error ? (
            <EmptyState
              icon={RefreshCw}
              title="Couldn't load products"
              message={error}
              action={
                <button
                  onClick={loadProducts}
                  className="rounded-full bg-raspberry px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-raspberry-dark"
                >
                  Try again
                </button>
              }
            />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No products found"
              message={
                searchQuery || activeFilterCount > 0
                  ? "Try a different search or adjust your filters."
                  : "Check back soon — sellers are adding new items."
              }
              action={
                (searchQuery || activeFilterCount > 0) && (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setFilters({
                        category: "All",
                        minPrice: "",
                        maxPrice: "",
                        sortBy: "latest",
                      });
                    }}
                    className="rounded-full border border-line px-6 py-2.5 text-sm font-medium text-ink transition-colors hover:border-raspberry/40 hover:text-raspberry"
                  >
                    Clear filters
                  </button>
                )
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-8 lg:grid-cols-4 xl:grid-cols-5">
                {visibleProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    seller={product.seller ?? null}
                    onClick={() => handleProductClick(product.id)}
                    loading={index < 8 ? "eager" : "lazy"}
                  />
                ))}
              </div>

              {/* Load more sentinel */}
              <div ref={sentinelRef} className="h-10" aria-hidden="true" />
              {hasMore && (
                <p className="pb-4 text-center text-xs text-ink-soft">
                  Showing {visibleProducts.length} of {filteredProducts.length}{" "}
                  — keep scrolling
                </p>
              )}
            </>
          )}
        </section>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
