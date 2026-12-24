// AddEdit.tsx
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Upload, X, ImagePlus, AlertCircle } from "lucide-react";
import { CATEGORIES } from "../data/mockData";
import {
  addSellerProduct,
  updateSellerProduct,
  fetchProduct,
} from "../services/api";
import { getOptimizedImageUrl } from "../utils/helpers";
import { ThemeToggle } from "../components/common/ThemeToggle";

export function AddEditProduct() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;
  // For editing flow you might fetch product details by id and populate initial state.
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    description: "",
    category: CATEGORIES.find((c) => c !== "All") || "Suit",
    isActive: true,
  });
  // image URLs pasted by user or existing
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  // files selected from device
  const [files, setFiles] = useState<File[]>([]);
  const [filePreviews, setFilePreviews] = useState<string[]>([]);
  // UI mode: either show Upload UI or Paste URL UI (user can toggle)
  const [imageMode, setImageMode] = useState<"upload" | "url">("url");
  // drag state for dropzone styling
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // file input ref so we can open file dialog programmatically
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const MAX_FILES = 2; // backend accepts at most 2 images per product
  const MAX_FILE_SIZE_BYTES = 500 * 1024; // 500KB per file
  // create previews whenever files change. revoke old previews to avoid leaks.
  useEffect(() => {
    // revoke previous preview urls
    filePreviews.forEach((u) => {
      try {
        URL.revokeObjectURL(u);
      } catch {
        // ignore
      }
    });
    const urls = files.map((f) => URL.createObjectURL(f));
    setFilePreviews(urls);
    return () => {
      urls.forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch {
          // ignore
        }
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files]); // note: filePreviews handled inside effect
  // Load product data for editing
  useEffect(() => {
    if (isEditing && id) {
      const loadProduct = async () => {
        try {
          const product = await fetchProduct(id);
          setFormData({
            name: product.title || "",
            price: product.price ? String(product.price) : "",
            description: product.description || "",
            category:
              product.categories?.name ||
              CATEGORIES.find((c) => c !== "All") ||
              "Suit",
            isActive: product.is_active ?? true,
          });
          setImageUrls(product.images || []);
        } catch (err: any) {
          console.error("Failed to fetch product:", err);
          alert(err?.message || "Failed to load product details");
          navigate("/seller/dashboard");
        }
      };
      loadProduct();
    }
  }, [id, isEditing, navigate]);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (imageUrls.length + files.length === 0) {
      setError("Please add at least one product image (upload or paste URL)");
      return;
    }
    try {
      const payload = {
        title: formData.name,
        price: Number(formData.price),
        description: formData.description,
        category: formData.category,
        isActive: formData.isActive ?? true, // Ensure active by default
        imageUrls,
        files,
      };
      if (isEditing && id) {
        await updateSellerProduct(id, payload);
        alert("Product updated successfully!");
      } else {
        await addSellerProduct(payload);
        alert("Product added successfully!");
      }
      navigate("/seller/dashboard");
    } catch (err: any) {
      console.error("Add/Edit product error", err);
      setError(err?.message || "Failed to save product");
    }
  };
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    });
  };
  const addImageUrl = () => {
    if (!newImageUrl.trim()) return;
    const currentTotal = imageUrls.length + files.length;
    if (currentTotal >= MAX_FILES) {
      setError(`Maximum ${MAX_FILES} images allowed. Remove some to add new.`);
      return;
    }
    setImageUrls([...imageUrls, newImageUrl.trim()]);
    setNewImageUrl("");
    setError(null);
  };
  const removeImage = (index: number) => {
    setImageUrls(imageUrls.filter((_, i) => i !== index));
  };
  function validateAndAddFiles(selectedFiles: FileList | File[]) {
    if (!selectedFiles) return;
    const arr = Array.from(selectedFiles);
    const currentTotal = imageUrls.length + files.length;
    if (currentTotal >= MAX_FILES) {
      setError(`Maximum ${MAX_FILES} images allowed. Remove some to add new.`);
      return;
    }
    const remainingSlots = MAX_FILES - currentTotal;
    const accepted: File[] = [];
    for (const f of arr) {
      if (accepted.length >= remainingSlots) break;
      if (!f.type.startsWith("image/")) {
        // skip non-images
        continue;
      }
      if (f.size > MAX_FILE_SIZE_BYTES) {
        // skip files too big
        alert(`File "${f.name}" is larger than 500KB and was skipped.`);
        continue;
      }
      accepted.push(f);
    }
    if (accepted.length === 0) return;
    setFiles((prev) => [...prev, ...accepted]);
    setError(null);
    // reset input value so same file can be selected again if needed
    if (fileInputRef.current) fileInputRef.current.value = "";
  }
  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files;
    if (!selected) return;
    validateAndAddFiles(selected);
  }
  const removeFile = (index: number) => {
    // revoke the preview URL for the removed file
    try {
      if (filePreviews[index]) URL.revokeObjectURL(filePreviews[index]);
    } catch {
      /* ignore */
    }
    setFiles(files.filter((_, i) => i !== index));
  };
  // drop handlers
  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }
  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }
  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const dtFiles = e.dataTransfer.files;
    if (!dtFiles) return;
    validateAndAddFiles(dtFiles);
  }
  // open file dialog (used when user clicks the Upload button)
  function openFileDialog() {
    setImageMode("upload");
    // small timeout to ensure mode updated (not strictly necessary)
    setTimeout(() => {
      fileInputRef.current?.click();
    }, 0);
  }
  const remainingSlots = MAX_FILES - (imageUrls.length + files.length);

  const inputClass =
    "w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink placeholder-ink-soft/60 transition-colors focus:border-raspberry focus:outline-none focus:ring-2 focus:ring-raspberry/20";

  return (
    <div className="min-h-screen bg-blush">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-plum">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Link
            to="/seller/dashboard"
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-white/80 transition-colors hover:bg-surface/10 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
          <span className="font-display text-sm font-semibold text-white sm:text-base">
            {isEditing ? "Edit product" : "Add product"}
          </span>
          <ThemeToggle variant="plum" className="ml-auto" />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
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

          {/* Product Name */}
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-ink">
              Product name <span className="text-raspberry">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              placeholder="e.g. Kitenge two-piece set"
              value={formData.name}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* Price */}
          <div>
            <label htmlFor="price" className="mb-1.5 block text-sm font-medium text-ink">
              Price (TZS) <span className="text-raspberry">*</span>
            </label>
            <input
              type="number"
              id="price"
              name="price"
              required
              min="0"
              step="1000"
              placeholder="0"
              value={formData.price}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {/* Category */}
          <div>
            <label htmlFor="category" className="mb-1.5 block text-sm font-medium text-ink">
              Category <span className="text-raspberry">*</span>
            </label>
            <select
              id="category"
              name="category"
              required
              value={formData.category}
              onChange={handleChange}
              className={inputClass}
            >
              {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-ink">
              Description <span className="text-raspberry">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              required
              rows={5}
              placeholder="Describe your product in detail — size, material, condition..."
              value={formData.description}
              onChange={handleChange}
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* Images */}
          <div className="border-t border-line pt-6">
            <label className="mb-1.5 block text-sm font-medium text-ink">
              Product images <span className="text-raspberry">*</span>
            </label>
            <p className="mb-3 text-xs text-ink-soft">
              Up to {MAX_FILES} images, max 500KB each.
            </p>

            {/* Mode toggle */}
            <div className="mb-4 flex gap-2">
              <button
                type="button"
                onClick={openFileDialog}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                  imageMode === "upload"
                    ? "border-raspberry bg-raspberry-soft text-raspberry"
                    : "border-line bg-surface text-ink hover:border-raspberry/40"
                }`}
                disabled={remainingSlots <= 0}
              >
                <Upload className="h-4 w-4" />
                Upload
              </button>
              <button
                type="button"
                onClick={() => setImageMode("url")}
                className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                  imageMode === "url"
                    ? "border-raspberry bg-raspberry-soft text-raspberry"
                    : "border-line bg-surface text-ink hover:border-raspberry/40"
                }`}
                disabled={remainingSlots <= 0}
              >
                Paste URL
              </button>
            </div>

            {/* Hidden native file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Upload mode: show dropzone */}
            {imageMode === "upload" && remainingSlots > 0 && (
              <div
                onDragOver={handleDragOver}
                onDragEnter={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`mb-4 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                  isDragging
                    ? "border-raspberry bg-raspberry-soft/50"
                    : "border-line bg-blush/50"
                }`}
              >
                <ImagePlus className="mb-2 h-8 w-8 text-ink-soft" />
                <p className="text-sm text-ink">
                  Click{" "}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="font-semibold text-raspberry hover:underline"
                  >
                    choose files
                  </button>{" "}
                  or drag &amp; drop
                </p>
                <p className="mt-1 text-xs text-ink-soft">
                  {remainingSlots} slot{remainingSlots === 1 ? "" : "s"} left ·
                  images only · max 500KB each
                </p>
              </div>
            )}

            {/* URL mode: paste input */}
            {imageMode === "url" && remainingSlots > 0 && (
              <div className="mb-4 flex gap-2">
                <input
                  type="url"
                  placeholder="Paste image URL (e.g., from Unsplash)"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addImageUrl();
                    }
                  }}
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={addImageUrl}
                  className="flex shrink-0 items-center gap-2 rounded-xl bg-plum px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-plum-soft"
                >
                  <Upload className="h-4 w-4" />
                  <span className="hidden sm:inline">Add</span>
                </button>
              </div>
            )}

            {/* Selected images grid */}
            <div>
              <p className="mb-2 text-sm font-medium text-ink">
                Selected images ({imageUrls.length + files.length}/
                {MAX_FILES})
              </p>
              {imageUrls.length + files.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line bg-blush/50 px-4 py-6 text-center text-sm text-ink-soft">
                  No images yet — add some above.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {imageUrls.map((url, index) => (
                    <div
                      key={index}
                      className="relative aspect-[4/5] overflow-hidden rounded-xl bg-blush"
                    >
                      <img
                        src={getOptimizedImageUrl(url, "thumbnail")}
                        alt={`Product image ${index + 1}`}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "/placeholder-image.jpg";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute right-2 top-2 rounded-full bg-raspberry p-1 text-white transition-colors hover:bg-raspberry-dark"
                        aria-label="Remove image"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {filePreviews.map((preview, index) => (
                    <div
                      key={`file-${index}`}
                      className="relative aspect-[4/5] overflow-hidden rounded-xl bg-blush"
                    >
                      <img
                        src={preview}
                        alt={`Pending upload ${files[index]?.name || index}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="absolute right-2 top-2 rounded-full bg-raspberry p-1 text-white transition-colors hover:bg-raspberry-dark"
                        aria-label="Remove image"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <p className="mt-2 text-xs text-ink-soft">
              {remainingSlots <= 0
                ? "Maximum images reached."
                : "You can switch between Upload and Paste URL to add more."}
            </p>
          </div>

          {/* Active Status */}
          <div className="flex items-center gap-3 rounded-xl border border-line bg-blush/50 px-4 py-3">
            <input
              type="checkbox"
              id="isActive"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className="h-5 w-5 rounded border-line text-raspberry focus:ring-raspberry/30"
            />
            <label htmlFor="isActive" className="text-sm font-medium text-ink">
              Make product active (visible to buyers)
            </label>
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate("/seller/dashboard")}
              className="flex-1 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-blush"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-raspberry px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-raspberry-dark"
            >
              {isEditing ? "Update product" : "Add product"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
