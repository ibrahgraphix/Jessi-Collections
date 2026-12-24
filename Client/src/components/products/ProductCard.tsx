import React from "react";
import { MapPin, Eye } from "lucide-react";
import { formatPrice, getOptimizedImageUrl } from "../../utils/helpers";

interface ProductCardProps {
  product: {
    id?: string | number;
    title?: string;
    price?: number | string;
    discount_price?: number | string | null;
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
    categories?: { name?: string } | null;
    category?: string;
    [key: string]: any;
  };
  seller?: {
    id?: string | number;
    sellerId?: string | number;
    seller_id?: string | number;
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

export function ProductCard({ product, seller, onClick, loading }: ProductCardProps) {
  const images = product?.images || [];
  const rawImage = images[0] || "/placeholder-image.jpg";
  const imageUrl = getOptimizedImageUrl(rawImage, "thumbnail");

  const title = product?.title || "Untitled product";
  const priceNumber = Number(product?.price ?? 0);
  const priceLabel = formatPrice(Number.isNaN(priceNumber) ? 0 : priceNumber);
  const discountNumber = Number(product?.discount_price ?? 0);
  const hasDiscount =
    product?.discount_price != null &&
    !Number.isNaN(discountNumber) &&
    discountNumber > 0;

  const shopName =
    (seller && (seller.shopName ?? seller.shop_name)) ||
    (product?.seller && (product.seller.shopName ?? product.seller.shop_name)) ||
    "Seller";

  const city = product?.city || seller?.city || "";
  const street = product?.street || seller?.street || product?.location || "";
  const location = [city, street].filter(Boolean).join(", ");
  const category = product?.categories?.name || product?.category || "";
  const views = Math.max(0, Math.floor(Number(product?.views_count ?? 0)));

  const handleClick = () => {
    onClick?.(product?.id);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick?.(product?.id);
    }
  };

  return (
    <article
      className="group cursor-pointer"
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={`${title} — ${priceLabel}`}
    >
      {/* Image */}
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-blush">
        <img
          src={imageUrl}
          alt={title}
          loading={loading || "lazy"}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "/placeholder-image.jpg";
          }}
        />
        {hasDiscount && (
          <span className="absolute left-2 top-2 rounded-full bg-raspberry px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
            Sale
          </span>
        )}
        {views > 0 && (
          <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-plum/70 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
            <Eye className="h-3 w-3" />
            {views}
          </span>
        )}
      </div>

      {/* Details */}
      <div className="pt-3">
        <h3
          className="line-clamp-2 text-sm font-medium leading-snug text-ink transition-colors group-hover:text-raspberry"
          title={title}
        >
          {title}
        </h3>
        <p className="mt-0.5 truncate text-xs text-ink-soft">{shopName}</p>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          {hasDiscount ? (
            <>
              <span className="text-sm font-bold text-raspberry">
                {formatPrice(discountNumber)}
              </span>
              <span className="text-xs text-ink-soft line-through">
                {priceLabel}
              </span>
            </>
          ) : (
            <span className="text-sm font-bold text-ink">{priceLabel}</span>
          )}
        </div>
        {(category || location) && (
          <div className="mt-1 flex items-center gap-1 text-[11px] text-ink-soft">
            {location && (
              <>
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">{location}</span>
              </>
            )}
            {category && (
              <span className="truncate">
                {location ? "· " : ""}
                {category}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
