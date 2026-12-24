export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-TZ', {
    style: 'currency',
    currency: 'TZS',
    minimumFractionDigits: 0,
  }).format(price);
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) return 'Today';
  if (diffInDays === 1) return 'Yesterday';
  if (diffInDays < 7) return `${diffInDays} days ago`;
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
  return date.toLocaleDateString();
};

export const generateWhatsAppLink = (
  phoneNumber: string,
  productName: string,
  productId: string
): string => {
  const isGeneral = productName === "General Inquiry";
  const url = isGeneral 
    ? `${window.location.origin}/shop/${productId}` 
    : `${window.location.origin}/product/${productId}`;
    
  const message = isGeneral
    ? `Habari! Nahitaji kufahamu zaidi kuhusu duka lako: ${url}`
    : `ningependa kupata taarifa zaidi kuhus hii bidhaa. Naipataje?\n\n${url}`;
    
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${encodedMessage}`;
};

/**
 * WhatsApp link for a specific product — message names the product and links to it.
 */
export const generateProductWhatsAppLink = (
  phoneNumber: string,
  productName: string,
  productId: string
): string => {
  const url = `${window.location.origin}/product/${productId}`;
  const message = `Habari! Nina nia ya kununua "${productName}". Naipataje?\n\n${url}`;
  return `https://wa.me/${phoneNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(message)}`;
};

export const generateCallLink = (phoneNumber: string): string => {
  return `tel:${phoneNumber}`;
};

export const generateShareText = (productName: string, productId: string): string => {
  const url = `${window.location.origin}/product/${productId}`;
  return `ningependa kupata taarifa zaidi kuhus hii bidhaa. Naipataje?\n\n${url}`;
};

export const shareViaWhatsApp = (productName: string, productId: string): void => {
  const text = generateShareText(productName, productId);
  const encodedText = encodeURIComponent(text);
  window.open(`https://wa.me/?text=${encodedText}`, '_blank');
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    return false;
  }
};

/**
 * Transforms a Cloudinary URL to request specific dimensions and optimization settings.
 * Supported sizes: 'thumbnail' (400x400) and 'full' (1000x1000).
 */
export function getOptimizedImageUrl(
  url: string | undefined | null,
  size: "thumbnail" | "full" = "full"
): string {
  if (!url) return "/placeholder-image.jpg";
  if (!url.includes("cloudinary.com")) return url;

  const thumbnailPart = "w_400,h_400,c_fill,f_auto,q_auto:eco";
  const fullPart = "w_1000,h_1000,c_fill,f_auto,q_auto";
  const selectedSize = size === "thumbnail" ? thumbnailPart : fullPart;

  // Cloudinary URL structure: .../upload/[transformations]/v123...
  const uploadSegment = "/upload/";
  const uploadIndex = url.indexOf(uploadSegment);
  if (uploadIndex === -1) return url;

  const preUpload = url.substring(0, uploadIndex + uploadSegment.length);
  const postUpload = url.substring(uploadIndex + uploadSegment.length);

  // Check if there's already a transformation segment before the version (starts with 'v')
  const segments = postUpload.split("/");
  if (segments.length === 0) return url;

  const firstSegment = segments[0];
  const isVersion = /^v\d+$/.test(firstSegment);

  if (isVersion) {
    // No transformation existing, insert ours
    return `${preUpload}${selectedSize}/${postUpload}`;
  } else {
    // Replace existing transformation with ours
    const restOfUrl = segments.slice(1).join("/");
    return `${preUpload}${selectedSize}/${restOfUrl}`;
  }
}
