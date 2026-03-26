// src/pages/HomePage.tsx
import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Header } from "../components/layout/Header";
import { BottomNav } from "../components/layout/BottomNav";
import { ProductCard } from "../components/products/ProductCard";
import { Search } from "lucide-react";
import { CATEGORIES } from "../data/mockData";
import { FilterOptions } from "../types/index";
import { fetchProducts, getAuthToken } from "../services/api";

export function HomePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<FilterOptions>({
    category: "All",
    minPrice: "",
    maxPrice: "",
    sortBy: "latest",
  });
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIsAuthenticated(!!getAuthToken());
    loadProducts();
  }, []);

  useEffect(() => {
    if (searchParams.get('search') === 'true' && searchInputRef.current) {
      searchInputRef.current.focus();
      searchInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [searchParams]);

  async function loadProducts() {
    setLoading(true);
    try {
      const data = await fetchProducts();
      setProducts(data);
    } catch (err) {
      console.error("Failed to fetch products", err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  const handleProductClick = (productId: string) => {
    navigate(`/product/${productId}`);
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];

    // Filter by search query (local search)
    if (searchQuery) {
      list = list.filter((p) =>
        p.title?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category
    if (filters.category !== "All") {
      list = list.filter((p) => p.categories?.name === filters.category);
    }

    // Price filters
    if (filters.minPrice)
      list = list.filter((p) => Number(p.price) >= Number(filters.minPrice));
    if (filters.maxPrice)
      list = list.filter((p) => Number(p.price) <= Number(filters.maxPrice));

    // Sort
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

  const getSeller = (product: any) => {
    return product.seller ?? { id: product.seller_id, shop_name: "Seller" };
  };

  return (
    <div className="min-h-screen bg-[#050505] pb-20 sm:pb-0">
      <Header
        showSearch={false}
        showAuthButtons={!isAuthenticated}
        isAuthenticated={isAuthenticated}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Filters and Search Bar side-by-side */}
        <div className="flex items-center justify-between gap-3 mb-6">
          {/* Left: Category Filter */}
          <div className="w-[40%] sm:w-1/3">
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="w-full px-3 py-2 bg-[#0a0a0a] text-white border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c5a059]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          
          {/* Right: Search Bar */}
          <div className="w-[60%] sm:w-1/2 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#0a0a0a] text-white border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c5a059]"
            />
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-16">Loading...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                seller={getSeller(product)}
                onClick={() => handleProductClick(product.id)}
                loading={index < 8 ? "eager" : "lazy"}
              />
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
