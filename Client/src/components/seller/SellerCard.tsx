// src/components/seller/SellerCard.tsx
import { MapPin, Phone, Eye, Package } from "lucide-react";
import { Link } from "react-router-dom";
import { Seller } from "../../types";
import { generateWhatsAppLink, generateCallLink } from "../../utils/helpers";
import { WhatsAppIcon } from "../common/WhatsAppIcon";

interface SellerCardProps {
  seller: Seller;
  showActions?: boolean;
  productName?: string;
  productId?: string;
}

export function SellerCard({
  seller,
  showActions = true,
  productName = "General Inquiry",
  productId = seller.id
}: SellerCardProps) {
  const shopName = (seller as any).shop_name || (seller as any).shopName || "Unnamed Shop";
  const anySeller = seller as any;
  const phone =
    anySeller.phone_number || anySeller.phone || anySeller.whatsapp_number;
  const whatsapp =
    anySeller.whatsapp_number || anySeller.whatsappNumber || phone;

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
      <div className="mb-3 flex items-start gap-3">
        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-raspberry-soft font-display text-lg font-bold text-raspberry">
          {String(shopName).charAt(0).toUpperCase() || "S"}
        </div>
        <div className="min-w-0 flex-1">
          <Link
            to={`/shop/${seller.id}`}
            className="font-display text-base font-semibold text-ink transition-colors hover:text-raspberry"
          >
            {shopName}
          </Link>
          <p className="mt-0.5 line-clamp-2 text-sm text-ink-soft">
            {(seller as any).bio || "No bio available"}
          </p>
        </div>
      </div>

      <div className="mb-4 space-y-1.5 text-sm text-ink-soft">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 flex-shrink-0 text-ink-soft/70" />
          <span>
            {(seller as any).street ? `${(seller as any).street}, ` : ""}
            {seller.city || "N/A"}
            {seller.region ? `, ${seller.region}` : ""}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Package className="h-4 w-4" />
            <span>{(seller as any).product_count || 0} products</span>
          </div>
          <div className="flex items-center gap-1">
            <Eye className="h-4 w-4" />
            <span>{(seller as any).profile_views || 0} profile views</span>
          </div>
        </div>
      </div>

      {showActions && (
        <div className="grid grid-cols-2 gap-2">
          <a
            href={generateCallLink(phone || "")}
            className="flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-plum/30 hover:bg-blush"
          >
            <Phone className="h-4 w-4" />
            <span>Call</span>
          </a>
          <a
            href={generateWhatsAppLink(whatsapp || "", productName, productId)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl bg-whatsapp px-4 py-2.5 text-sm font-semibold text-plum-deep transition-colors hover:bg-whatsapp-dark"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>WhatsApp</span>
          </a>
        </div>
      )}
    </div>
  );
}
