// src/pages/ProductDetailPage.tsx
import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Phone, Share2, Eye, Calendar, Tag } from "lucide-react";
import { ImageGallery } from "../components/products/ImageGallery";
import { SellerCard } from "../components/seller/SellerCard";
import {
  formatPrice,
  formatDate,
  generateWhatsAppLink,
  shareViaWhatsApp,
  copyToClipboard,
  generateShareText,
  getOptimizedImageUrl,
} from "../utils/helpers";
import { fetchProduct, incrementProductView } from "../services/api";

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [product, setProduct] = useState<any>(null);
  const [seller, setSeller] = useState<any>(null);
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
        console.log("Fetched product:", fetchedProduct); // Debug log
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
    const description = product.description?.substring(0, 160) || "Check out this product on Jessi Collections";
    const firstImageUrl = product.images && product.images.length > 0 
      ? getOptimizedImageUrl(product.images[0], "full") 
      : `${window.location.origin}/logo.jpg`;
    const url = window.location.href;

    // Update standard meta tags
    document.title = `${title} | Jessi Collections`;

    // Update Open Graph tags
    const updateMetaTag = (property: string, content: string, attr = "property") => {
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400">Loading product...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">{error || "Product not found"}</p>
          <button
            onClick={() => navigate("/")}
            className="text-white hover:underline"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const handleCopyLink = async () => {
    const text = generateShareText(product.title, product.id);
    const success = await copyToClipboard(text);
    if (success) {
      alert("Link copied to clipboard!");
      setShowShareMenu(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      {/* Header */}
      <header className="bg-[#0a0a0a] shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link
              to="/"
              className="p-2 hover:bg-[#050505] rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <span className="text-white">Product Details</span>
            <div className="relative">
              <button
                onClick={() => setShowShareMenu(!showShareMenu)}
                className="p-2 hover:bg-[#050505] rounded-lg transition-colors"
              >
                <Share2 className="w-6 h-6" />
              </button>
              {showShareMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-[#0a0a0a] rounded-lg shadow-lg border border-[#333] py-2">
                  <button
                    onClick={() => {
                      shareViaWhatsApp(product.title, product.id);
                      setShowShareMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left hover:bg-[#050505] transition-colors"
                  >
                    Share via WhatsApp
                  </button>
                  {/*<button
                    onClick={handleCopyLink}
                    className="w-full px-4 py-2 text-left hover:bg-[#050505] transition-colors"
                  >
                    Copy Link
                  </button>*/}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Images */}
          <div>
            <ImageGallery
              images={product.images || []}
              productName={product.title}
            />
          </div>

          {/* Right Column - Details */}
          <div className="space-y-6">
            {/* Product Info */}
            <div>
              <h1 className="text-white mb-3">{product.title}</h1>
              <div className="flex items-baseline gap-3 mb-4">
                {product.discount_price && Number(product.discount_price) > 0 ? (
                  <>
                    <div className="text-2xl font-bold text-white">
                      {formatPrice(Number(product.discount_price))}
                    </div>
                    <div className="text-lg text-gray-500 line-through">
                      {formatPrice(product.price)}
                    </div>
                    <span className="bg-red-600/20 text-red-500 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide">
                      Sale
                    </span>
                  </>
                ) : (
                  <div className="text-2xl font-bold text-white">
                    {formatPrice(product.price)}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-white mb-4">
                <div className="flex items-center gap-1">
                  <Tag className="w-4 h-4" />
                  <span>{product.categories?.name || "Uncategorized"}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  <span>{product.views_count || 0} views</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>Posted {formatDate(product.created_at)}</span>
                </div>
              </div>
              <div>
                <h2 className="text-white mb-2">Description</h2>
                <p className="text-white whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            </div>

            {/* Seller Info */}
            {seller && (
              <div>
                <h2 className="text-white mb-3">Seller Information</h2>
                <SellerCard 
                  seller={seller} 
                  productName={product.title}
                  productId={product.id}
                />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
