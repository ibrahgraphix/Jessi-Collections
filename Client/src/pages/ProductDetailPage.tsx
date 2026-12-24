// src/pages/ProductDetailPage.tsx
import { useState, useEffect, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Share2,
  Eye,
  Calendar,
  Tag,
  MapPin,
  Package,
  RefreshCw,
} from "lucide-react";
import { ImageGallery } from "../components/products/ImageGallery";
import { ProductCard } from "../components/products/ProductCard";
import { SellerCard } from "../components/seller/SellerCard";
import { ProductGridSkeleton } from "../components/common/Skeleton";
import { EmptyState } from "../components/common/EmptyState";
import { WhatsAppIcon } from "../components/common/WhatsAppIcon";
import { ThemeToggle } from "../components/common/ThemeToggle";
import { Footer } from "../components/layout/Footer";
import {
  formatPrice,
  formatDate,
  generateWhatsAppLink,
  generateProductWhatsAppLink,
  shareViaWhatsApp,
  copyToClipboard,
  generateShareText,
  getOptimizedImageUrl,
} from "../utils/helpers";
import {
  fetchProduct,
  fetchProducts,
  incrementProductView,
} from "../services/api";

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [product, setProduct] = useState<any>(null);
  const [seller, setSeller] = useState<any>(null);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError("No product ID provided");
      setLoading(false);
      return;
    }
    async function loadProduct() {
      try {
        setLoading(true);
        setError(null);
        const fetchedProduct = await fetchProduct(id as string);
        setProduct(fetchedProduct);
        // Seller is enriched in fetchedProduct
        const enrichedSeller = fetchedProduct?.seller;
        if (enrichedSeller) {
          setSeller({
            ...enrichedSeller,
            shop_name: enrichedSeller.shop_name,
            bio: enrichedSeller.bio,
            city: enrichedSeller.city,
            region: enrichedSeller.region,
            whatsapp_number: enrichedSeller.whatsapp_number,
            phone_number:
              enrichedSeller.phone_number || enrichedSeller.whatsapp_number,
            product_count: enrichedSeller.product_count || 0,
            profile_views: enrichedSeller.profile_views || 0,
          });
        }
      } catch (err: any) {
        console.error("Failed to fetch product", err);
        setError(err?.message || "Product not found");
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [id]);

  // Load all products once for "more from shop" / "you may also like"
  useEffect(() => {
    let cancelled = false;
    async function loadRelated() {
      setRelatedLoading(true);
      try {
        const data = await fetchProducts();
        if (!cancelled) {
          setAllProducts(Array.isArray(data) ? data : data?.products ?? []);
        }
      } catch {
        if (!cancelled) setAllProducts([]);
      } finally {
        if (!cancelled) setRelatedLoading(false);
      }
    }
    loadRelated();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!product || !id) return;

    const viewedKey = `viewed_product_${id}`;
    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;

    // Check if we already incremented this in the current session/render cycle
    // to avoid React strict mode double-firing
    if ((window as any)[viewedKey]) return;

    const lastViewedStr = localStorage.getItem(viewedKey);
    const lastViewed = lastViewedStr ? parseInt(lastViewedStr, 10) : 0;

    if (!lastViewedStr || now - lastViewed > oneDayMs) {
      (window as any)[viewedKey] = true; // Set session flag
      const incrementViewIfNeeded = async () => {
        try {
          await incrementProductView(id);
          localStorage.setItem(viewedKey, now.toString());
          // Fetch updated count
          const updatedProduct = await fetchProduct(id);
          setProduct(updatedProduct);
        } catch (incErr) {
          console.error("Failed to increment product view", incErr);
        }
      };
      incrementViewIfNeeded();
    }
  }, [product?.id, id]);

  // Update meta tags for social sharing
  useEffect(() => {
    if (!product) return;

    const title = product.title || "Jessi Collections";
    const description =
      product.description?.substring(0, 160) ||
      "Check out this product on Jessi Collections";
    const firstImageUrl =
      product.images && product.images.length > 0
        ? getOptimizedImageUrl(product.images[0], "full")
        : `${window.location.origin}/logo.jpg`;
    const url = window.location.href;

    // Update standard meta tags
    document.title = `${title} | Jessi Collections`;

    // Update Open Graph tags
    const updateMetaTag = (
      property: string,
      content: string,
      attr = "property"
    ) => {
      let element = document.querySelector(`meta[${attr}="${property}"]`);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attr, property);
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    };

    updateMetaTag("og:title", title);
    updateMetaTag("og:description", description);
    updateMetaTag("og:image", firstImageUrl);
    updateMetaTag("og:url", url);
    updateMetaTag("og:site_name", "Jessi Collections");

    // Update Twitter tags
    updateMetaTag("twitter:title", title, "name");
    updateMetaTag("twitter:description", description, "name");
    updateMetaTag("twitter:image", firstImageUrl, "name");

    // Optional: add a canonical link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", url);
  }, [product]);

  const youMayAlsoLike = useMemo(() => {
    if (!product) return [];
    const others = allProducts.filter(
      (p) => String(p.id) !== String(product.id)
    );
    const categoryName =
      product.categories?.name || product.category || null;
    if (!categoryName) return others.slice(0, 4);
    const sameCategory = others.filter(
      (p) => (p.categories?.name || p.category) === categoryName
    );
    return (sameCategory.length > 0 ? sameCategory : others).slice(0, 4);
  }, [product, allProducts]);

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="aspect-[4/5] animate-pulse rounded-2xl bg-blush" />
            <div className="space-y-4">
              <div className="h-8 w-3/4 animate-pulse rounded-lg bg-blush" />
              <div className="h-6 w-1/3 animate-pulse rounded-lg bg-blush" />
              <div className="h-24 w-full animate-pulse rounded-xl bg-blush" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <EmptyState
          icon={RefreshCw}
          title="Product not found"
          message={error || "This product may have been removed."}
          action={
            <Link
              to="/"
              className="rounded-full bg-raspberry px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-raspberry-dark"
            >
              Back to home
            </Link>
          }
        />
      </div>
    );
  }

  const whatsappNumber =
    seller?.whatsapp_number || seller?.phone_number || "";
  const whatsappProductLink = whatsappNumber
    ? generateProductWhatsAppLink(whatsappNumber, product.title, product.id)
    : null;
  const whatsappGeneralLink = whatsappNumber
    ? generateWhatsAppLink(whatsappNumber, "General Inquiry", seller?.id || product.id)
    : null;

  const handleCopyLink = async () => {
    const text = generateShareText(product.title, product.id);
    const success = await copyToClipboard(text);
    if (success) {
      alert("Link copied to clipboard!");
      setShowShareMenu(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas pb-24 lg:pb-0">
      {/* Slim top bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-blush"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">Back</span>
          </button>
          <span className="max-w-[50%] truncate font-display text-sm font-semibold text-plum sm:text-base">
            {product.title}
          </span>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <div className="relative">
            <button
              onClick={() => setShowShareMenu(!showShareMenu)}
              className="rounded-lg p-2 text-ink transition-colors hover:bg-blush"
              aria-label="Share product"
            >
              <Share2 className="h-5 w-5" />
            </button>
            {showShareMenu && (
              <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-lg">
                <button
                  onClick={() => {
                    shareViaWhatsApp(product.title, product.id);
                    setShowShareMenu(false);
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-ink transition-colors hover:bg-blush"
                >
                  Share via WhatsApp
                </button>
                <button
                  onClick={handleCopyLink}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-ink transition-colors hover:bg-blush"
                >
                  Copy link
                </button>
              </div>
            )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Images */}
          <div>
            <ImageGallery
              images={product.images || []}
              productName={product.title}
            />
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                {product.categories?.name || product.category ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-raspberry-soft px-3 py-1 text-xs font-medium text-raspberry">
                    <Tag className="h-3 w-3" />
                    {product.categories?.name || product.category}
                  </span>
                ) : null}
              </div>
              <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                {product.title}
              </h1>

              <div className="mt-3 flex items-baseline gap-3">
                {product.discount_price &&
                Number(product.discount_price) > 0 ? (
                  <>
                    <div className="font-display text-3xl font-bold text-raspberry">
                      {formatPrice(Number(product.discount_price))}
                    </div>
                    <div className="text-lg text-ink-soft line-through">
                      {formatPrice(product.price)}
                    </div>
                  </>
                ) : (
                  <div className="font-display text-3xl font-bold text-ink">
                    {formatPrice(product.price)}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-ink-soft">
                <span className="flex items-center gap-1.5">
                  <Eye className="h-4 w-4" />
                  {product.views_count || 0} views
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  Posted {formatDate(product.created_at)}
                </span>
                {(product.city || seller?.city) && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    {product.city || seller?.city}
                    {product.region || seller?.region
                      ? `, ${product.region || seller?.region}`
                      : ""}
                  </span>
                )}
              </div>

              {product.description && (
                <div className="mt-6">
                  <h2 className="mb-2 font-display text-lg font-semibold text-ink">
                    Description
                  </h2>
                  <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink/90">
                    {product.description}
                  </p>
                </div>
              )}
            </div>

            {/* Desktop WhatsApp CTA */}
            {whatsappProductLink && (
              <a
                href={whatsappProductLink}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden w-full items-center justify-center gap-2 rounded-xl bg-whatsapp px-6 py-3.5 text-base font-semibold text-plum-deep transition-colors hover:bg-whatsapp-dark lg:flex"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Chat on WhatsApp about this item
              </a>
            )}

            {/* Seller Info */}
            {seller && (
              <div>
                <h2 className="mb-3 font-display text-lg font-semibold text-ink">
                  Sold by
                </h2>
                <SellerCard
                  seller={seller}
                  productName={product.title}
                  productId={product.id}
                />
                {whatsappGeneralLink && (
                  <a
                    href={whatsappGeneralLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-whatsapp/40 bg-whatsapp/10 px-6 py-3 text-sm font-semibold text-plum-deep transition-colors hover:bg-whatsapp/20"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    Ask the shop a question
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* You may also like */}
        <section className="mt-12">
          <h2 className="mb-4 font-display text-xl font-bold text-ink">
            You may also like
          </h2>
          {relatedLoading ? (
            <ProductGridSkeleton count={4} />
          ) : youMayAlsoLike.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-8 lg:grid-cols-4">
              {youMayAlsoLike.map((p, i) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  seller={p.seller ?? null}
                  onClick={() => navigate(`/product/${p.id}`)}
                  loading={i < 4 ? "eager" : "lazy"}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Package}
              title="Nothing else right now"
              message="Check back later for more products."
            />
          )}
        </section>
      </main>

      <Footer />

      {/* Sticky mobile WhatsApp CTA */}
      {whatsappProductLink && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 p-3 backdrop-blur-md lg:hidden">
          <a
            href={whatsappProductLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-whatsapp px-6 py-3.5 text-base font-semibold text-plum-deep transition-colors hover:bg-whatsapp-dark"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Chat on WhatsApp
          </a>
        </div>
      )}
    </div>
  );
}
