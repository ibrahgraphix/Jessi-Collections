// src/pages/SellerRegistration.tsx
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Store, AlertCircle } from "lucide-react";
import { ThemeToggle } from "../components/common/ThemeToggle";
import {
  completeSellerRegistration,
  getSeller,
  setSeller,
  getAuthToken,
} from "../services/api";

export function SellerRegistration() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    phoneNumber: "",
    whatsappNumber: "",
    shopName: "",
    bio: "",
    region: "",
    city: "",
    street: "",
  });

  // Prefill phone/whatsapp if we have seller in localStorage (non-blocking)
  useEffect(() => {
    const existingSeller = getSeller();
    if (existingSeller) {
      setFormData((s) => ({
        ...s,
        phoneNumber: existingSeller.phone ?? s.phoneNumber,
        whatsappNumber:
          existingSeller.whatsapp_number ??
          existingSeller.phone ??
          s.whatsappNumber,
      }));
    }
    // If not authenticated, redirect to login
    if (!getAuthToken()) {
      alert("Please login first");
      navigate("/login");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // minimal client-side validation (required fields)
    if (
      !formData.shopName ||
      !formData.region ||
      !formData.city ||
      !formData.street
    ) {
      setError("Please fill all required fields.");
      return;
    }

    setLoading(true);
    try {
      const res = await completeSellerRegistration({
        shopName: formData.shopName,
        whatsappNumber: formData.whatsappNumber || undefined,
        bio: formData.bio || undefined,
        region: formData.region,
        city: formData.city,
        street: formData.street,
      });

      // success: update local seller copy and navigate
      if (res?.seller) {
        try {
          setSeller(res.seller);
        } catch {}
      }

      alert(
        res?.message || "Registration successful! Redirecting to dashboard."
      );
      navigate("/seller/dashboard");
    } catch (err: any) {
      console.error("Registering seller:", err);
      setError(err?.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const inputClass =
    "w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink placeholder-ink-soft/60 transition-colors focus:border-raspberry focus:outline-none focus:ring-2 focus:ring-raspberry/20";

  return (
    <div className="min-h-screen bg-blush">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-plum">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-white/80 transition-colors hover:bg-surface/10 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">Back</span>
          </Link>
          <span className="font-display text-sm font-semibold text-white sm:text-base">
            Set up your shop
          </span>
          <ThemeToggle variant="plum" className="ml-auto" />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-raspberry shadow-lg shadow-raspberry/25">
            <Store className="h-8 w-8 text-white" />
          </div>
          <h1 className="font-display text-2xl font-bold text-plum">
            Start selling today
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Create your shop and reach thousands of buyers
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-8"
        >
          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-raspberry-soft px-4 py-3 text-sm text-raspberry-dark">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Contact Information */}
          <div>
            <h2 className="mb-4 font-display text-lg font-semibold text-plum">
              Contact information
            </h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="phoneNumber"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Phone number
                </label>
                <input
                  type="tel"
                  id="phoneNumber"
                  name="phoneNumber"
                  required
                  placeholder="+255 7XX XXX XXX"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="whatsappNumber"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  WhatsApp number
                </label>
                <input
                  type="tel"
                  id="whatsappNumber"
                  name="whatsappNumber"
                  required
                  placeholder="+255 7XX XXX XXX"
                  value={formData.whatsappNumber}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Shop Information */}
          <div className="border-t border-line pt-6">
            <h2 className="mb-4 font-display text-lg font-semibold text-plum">
              Shop information
            </h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="shopName"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Shop name
                </label>
                <input
                  type="text"
                  id="shopName"
                  name="shopName"
                  required
                  placeholder="e.g. Amani Fashion House"
                  value={formData.shopName}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="bio"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Short bio
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  rows={3}
                  placeholder="Tell buyers about your shop..."
                  value={formData.bio}
                  onChange={handleChange}
                  className={`${inputClass} resize-none`}
                />
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="border-t border-line pt-6">
            <h2 className="mb-4 font-display text-lg font-semibold text-plum">
              Location
            </h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="region"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Region
                </label>
                <select
                  id="region"
                  name="region"
                  required
                  value={formData.region}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select region</option>
                  <option value="Dar es Salaam">Dar es Salaam</option>
                  <option value="Arusha">Arusha</option>
                  <option value="Mwanza">Mwanza</option>
                  <option value="Dodoma">Dodoma</option>
                  <option value="Mbeya">Mbeya</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="city"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  City / district
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  required
                  placeholder="e.g. Kinondoni"
                  value={formData.city}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="street"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Street / area
                </label>
                <input
                  type="text"
                  id="street"
                  name="street"
                  required
                  placeholder="e.g. Mwenge"
                  value={formData.street}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-raspberry px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-raspberry-dark disabled:opacity-60"
          >
            {loading ? "Creating shop..." : "Create shop"}
          </button>
        </form>
      </main>
    </div>
  );
}
