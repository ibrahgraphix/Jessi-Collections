import React, { useEffect, useState } from "react";
import { useParams, Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Phone,
  Eye,
  Package,
  RefreshCw,
  BadgeCheck,
} from "lucide-react";
import { Footer } from "../components/layout/Footer";
import { EmptyState } from "../components/common/EmptyState";
import { WhatsAppIcon } from "../components/common/WhatsAppIcon";
import { ThemeToggle } from "../components/common/ThemeToggle";
import {
  generateWhatsAppLink,
  generateCallLink,
} from "../utils/helpers";
import {
  fetchSellerProfile,
  incrementSellerProfileView,
} from "../services/api";

export function SellerShopPage() {
  const params = useParams<Record<string, string | undefined>>();
  const location = useLocation();
  const navigate = useNavigate();

  // Accept multiple possible param names: sellerId, id, slug, shopSlug
  const routeParam =
    params.sellerId ?? params.id ?? params.slug ?? params.shopSlug ?? null;
  const queryParam = new URLSearchParams(location.search).get("sellerId");
  const sellerIdentifier = routeParam ?? queryParam ?? null;

  const [sellerProfile, setSellerProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSellerProfileAndView() {
      setLoading(true);
      setError(null);
      setSellerProfile(null);

      if (!sellerIdentifier) {
        setError("No seller id provided");
        setLoading(false);
        return;
      }

      try {
        // 1) fetch seller profile (public endpoint — no product list needed)
        const profile = await fetchSellerProfile(String(sellerIdentifier));
        if (profile && Object.keys(profile).length > 0) {
          setSellerProfile(profile);
        } else {
          setError("Shop not found");
        }

        // 2) increment seller profile view once per device per 24 hours
        try {
          const viewedKey = `viewed_seller_${sellerIdentifier}`;
          if ((window as any)[viewedKey]) return; // Stop if already done this session

          const lastStr = localStorage.getItem(viewedKey);
          const now = Date.now();
          const oneDayMs = 24 * 60 * 60 * 1000;
          const last = lastStr ? parseInt(lastStr, 10) : 0;
          if (!lastStr || now - last > oneDayMs) {
            (window as any)[viewedKey] = true; // Set session flag
            await incrementSellerProfileView(String(sellerIdentifier));
            localStorage.setItem(viewedKey, String(now));
            // refresh profile to show updated count
            try {
              const refreshed = await fetchSellerProfile(
                String(sellerIdentifier)
              );
              if (refreshed && Object.keys(refreshed).length > 0) {
                setSellerProfile(refreshed);
              }
            } catch (re) {
              // ignore
            }
          }
        } catch (incErr) {
          console.warn("Failed to increment seller profile view", incErr);
        }
      } catch (err: any) {
        console.error("Failed to fetch seller profile", err);
        setError(err?.message ?? "Failed to load shop");
      } finally {
        setLoading(false);
      }
    }

    loadSellerProfileAndView();
  }, [sellerIdentifier]);

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
          <div className="h-40 animate-pulse rounded-2xl bg-blush" />
          <div className="mt-4 h-24 animate-pulse rounded-2xl bg-blush" />
        </div>
      </div>
    );
  }

  if (error || !sellerProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <EmptyState
          icon={RefreshCw}
          title="Shop not found"
          message={error || "This shop may have been removed or doesn't exist."}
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

  // Normalize seller fields (accept both snake_case and camelCase)
  const s = sellerProfile;
  const seller = {
    id:
      s.id ?? s.sellerId ?? s.seller_id ?? sellerIdentifier ?? "",
    shopName: s.shop_name ?? s.shopName ?? s.name ?? "Seller",
    bio: s.bio ?? "",
    region: s.region ?? "",
    city: s.city ?? "",
    street: s.street ?? s.location ?? "",
    whatsappNumber:
      s.whatsapp_number ?? s.whatsappNumber ?? s.whatsapp ?? "",
    phoneNumber:
      s.phone ?? s.phone_number ?? s.phoneNumber ?? "",
    productCount:
      s.product_count ?? s.productCount ?? s.products_count ?? 0,
    profileViews: s.profile_views ?? s.profileViews ?? 0,
  };

  const locationText = [seller.street, seller.city, seller.region]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="min-h-screen bg-canvas pb-20 sm:pb-0">
      {/* Slim top bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-blush"
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">Back</span>
          </button>
          <span className="truncate font-display text-sm font-semibold text-plum sm:text-base">
            {seller.shopName}
          </span>
          <ThemeToggle className="ml-auto" />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {/* Seller Profile */}
        <section className="overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
          <div className="bg-plum px-6 py-10 text-center sm:px-10">
            <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-3xl bg-raspberry font-display text-4xl font-bold text-white shadow-xl">
              {String(seller.shopName || "S").charAt(0).toUpperCase()}
            </div>
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              {seller.shopName}
            </h1>
            {seller.bio && (
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-white/75">
                {seller.bio}
              </p>
            )}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/80">
              {locationText && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {locationText}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Package className="h-4 w-4" />
                {seller.productCount}{" "}
                {seller.productCount === 1 ? "product" : "products"}
              </span>
              <span className="flex items-center gap-1.5">
                <Eye className="h-4 w-4" />
                {seller.profileViews} profile views
              </span>
            </div>
            {s.is_verified && (
              <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-whatsapp/20 px-3 py-1 text-xs font-semibold text-whatsapp">
                <BadgeCheck className="h-3.5 w-3.5" />
                Verified shop
              </span>
            )}
          </div>

          {/* Contact Buttons */}
          <div className="grid grid-cols-2 gap-3 p-5 sm:p-6">
            <a
              href={generateCallLink(seller.phoneNumber)}
              className="flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-plum/30 hover:bg-blush"
            >
              <Phone className="h-4 w-4" />
              <span>Call</span>
            </a>
            <a
              href={generateWhatsAppLink(
                seller.whatsappNumber,
                "General Inquiry",
                seller.id
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl bg-whatsapp px-4 py-3.5 text-sm font-semibold text-plum-deep transition-colors hover:bg-whatsapp-dark"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
          </div>
        </section>

        {/* Hint back to browsing */}
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-blush/60 p-6 text-center">
          <p className="text-sm text-ink-soft">
            Want to see what&apos;s available? Browse all products or search by
            shop name.
          </p>
          <Link
            to="/"
            className="mt-3 inline-block rounded-full bg-raspberry px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-raspberry-dark"
          >
            Browse products
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
