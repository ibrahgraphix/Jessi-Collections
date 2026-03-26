import React, { useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Eye, X, ZoomIn, ChevronLeft, ChevronRight } from "lucide-react";
import { formatPrice, getOptimizedImageUrl } from "../../utils/helpers";
interface ProductCardProps {
  product: {
    id?: string | number;
    title?: string;
    price?: number | string;
    images?: string[];
    views_count?: number;
    location?: string;
    city?: string;
    street?: string;
    region?: string;
    created_at?: string;
    sellerId?: string | number;
    seller_id?: string | number;
    seller?: any;
    shop_slug?: string;
    [key: string]: any;
  };
  seller?: {
    id?: string | number;
    sellerId?: string | number;
    seller_id?: string | number;
    shop_slug?: string;
    shopName?: string;
    shop_name?: string;
    city?: string;
    street?: string;
    region?: string;
    [key: string]: any;
  } | null;
  onClick?: (id: string | number | undefined) => void;
  loading?: "lazy" | "eager";
}
function formatDateShort(dateStr?: string | null) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}
export function ProductCard({ product, seller, onClick, loading }: ProductCardProps) {
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  
  const images = product?.images || [];
  const hasMultipleImages = images.length > 1;
  const rawImage = images[0] || "/placeholder-image.jpg";
  const gridImage = getOptimizedImageUrl(rawImage, "thumbnail");
  
  const title = product?.title || "Untitled product";
  const priceNumber = Number(product?.price ?? 0);
  const priceLabel = formatPrice(Number.isNaN(priceNumber) ? 0 : priceNumber);

  // prefer many possible seller name fields
  const shopName =
    (seller && (seller.shopName ?? seller.shop_name ?? seller.shop_name)) ||
    (product?.seller &&
      (product.seller.shopName ?? product.seller.shop_name)) ||
    "Seller";

  // Determine seller identifier to use in link:
  // prefer id-like fields, then slug fields
  const sellerIdentifier =
    seller?.id ??
    seller?.sellerId ??
    seller?.seller_id ??
    seller?.shop_slug ??
    seller?.shopSlug ??
    product?.sellerId ??
    product?.seller_id ??
    product?.shop_slug ??
    (product?.seller &&
      (product.seller.id ??
        product.seller.sellerId ??
        product.seller.seller_id)) ??
    "";

  const city = product?.city || seller?.city || "Unknown city";
  const street =
    product?.street || seller?.street || product?.location || "Unknown street";
  const location = `${city}, ${street}`;
  const views = Math.max(0, Math.floor(Number(product?.views_count ?? 0)));
  const created = formatDateShort(product?.created_at);

  const handleClick = (e: React.MouseEvent) => {
    // If the click happened on the zoom modal, don't trigger card navigation
    if (isZoomOpen) return;
    onClick?.(product?.id);
  };

  const handleImageClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setZoomIndex(0);
    setIsZoomOpen(true);
  };

  const handleNextZoom = () => {
    setZoomIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handlePrevZoom = () => {
    setZoomIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        handleNextZoom();
      } else {
        handlePrevZoom();
      }
    }
    setTouchStartX(null);
  };

  return (
    <>
      <div
        className="relative group bg-[#0a0a0a] rounded-lg shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
        onClick={handleClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick?.(product?.id);
          }
        }}
      >
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden bg-[#050505] group/img">
          <img
            src={gridImage}
            alt={title}
            loading={loading || "lazy"}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/placeholder-image.jpg";
            }}
          />
          
          {/* Zoom Trigger Button - visible on hover */}
          <button
            onClick={handleImageClick}
            className="absolute bottom-2 right-2 p-2 bg-black/60 rounded-full text-white opacity-0 group-hover/img:opacity-100 transition-opacity hover:bg-gold-500/80"
            title="Zoom gallery"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          {/* Hidden Overlay to catch clicks on image area for zoom if preferred */}
          <div 
            className="absolute inset-0 z-[5]" 
            onClick={handleImageClick}
          />
        </div>
        {/* Content area */}
        <div className="p-3 relative z-10 bg-[#0a0a0a]">
          <div className="flex items-start gap-3">
            {/* Left: stacked info */}
            <div className="flex-1 min-w-0">
              {/* Product name - BOLD */}
              <h3
                className="font-bold text-white text-sm sm:text-base line-clamp-2 mb-1"
                title={title}
              >
                {title}
              </h3>
              {/* Category */}
              <div className="text-gray-400 mb-1 truncate" style={{ fontSize: "0.85rem" }}>
                {product?.categories?.name || product?.category || ""}
              </div>
              {/* Price */}
              <div className="flex flex-wrap items-baseline gap-2 mb-1">
                {product?.discount_price && Number(product.discount_price) > 0 ? (
                  <>
                    <div
                      className="text-[#c5a059] font-bold"
                      style={{ fontSize: "0.95rem" }}
                    >
                      {formatPrice(Number(product.discount_price))}
                    </div>
                    <div className="text-gray-500 line-through text-xs">
                      {priceLabel}
                    </div>
                  </>
                ) : (
                  <div
                    className="text-[#c5a059] font-bold"
                    style={{ fontSize: "0.95rem" }}
                  >
                    {priceLabel}
                  </div>
                )}
              </div>
              {/* Discount Badge if applicable */}
              {product?.discount_price && Number(product.discount_price) > 0 && (
                <div className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm z-10">
                  Sale
                </div>
              )}
              {/* Location with smaller icon */}
              <div
                className="flex items-center gap-1 text-gray-400 mb-1"
                style={{ fontSize: "0.72rem" }}
              >
                <MapPin className="w-3 h-3 text-gray-400" />
                <span className="truncate">{location}</span>
              </div>
            </div>
            {/* Right: views */}
            <div className="flex-shrink-0 flex flex-col items-center justify-start ml-2 pt-1">
              <div className="flex items-center gap-2 text-white">
                <Eye className="w-4 h-4" />
                <span className="text-sm font-medium">{views}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Zoom Modal Overlay */}
      {isZoomOpen && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 animate-in fade-in duration-300"
          onClick={() => setIsZoomOpen(false)}
        >
          {/* Close Button */}
          <button 
            className="absolute top-4 right-4 p-2 text-white/70 hover:text-white bg-white/10 rounded-full transition-colors z-[10000]"
            onClick={(e) => {
              e.stopPropagation();
              setIsZoomOpen(false);
            }}
          >
            <X className="w-6 h-6" />
          </button>

          {/* Navigation Arrows */}
          {hasMultipleImages && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); handlePrevZoom(); }}
                className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 p-3 text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-all z-[10000]"
              >
                <ChevronLeft className="w-8 h-8" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleNextZoom(); }}
                className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 p-3 text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-all z-[10000]"
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            </>
          )}
          
          <div 
            className="max-w-[90vw] max-h-[85vh] overflow-hidden rounded-lg shadow-2xl relative touch-pan-y"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <img 
              src={getOptimizedImageUrl(images[zoomIndex], "full")} 
              alt={title} 
              className="w-full h-full object-contain cursor-zoom-out select-none pointer-events-none"
              onClick={() => setIsZoomOpen(false)}
            />
          </div>

          {/* Footer Info */}
          <div className="absolute bottom-6 left-0 right-0 flex flex-col items-center gap-2 pointer-events-none">
            <span className="text-white font-medium tracking-wide drop-shadow-lg">
              {title}
            </span>
            {hasMultipleImages && (
              <span className="text-white/60 text-sm bg-black/40 px-3 py-1 rounded-full">
                {zoomIndex + 1} / {images.length}
              </span>
            )}
          </div>
        </div>
      )}
    </>
  );
}
