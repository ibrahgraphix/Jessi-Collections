import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getOptimizedImageUrl } from '../../utils/helpers';

interface ImageGalleryProps {
  images: string[];
  productName: string;
}

export function ImageGallery({ images, productName }: ImageGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const list = images.length > 0 ? images : ['/placeholder-image.jpg'];

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? list.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === list.length - 1 ? 0 : prev + 1));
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
        goToNext();
      } else {
        goToPrevious();
      }
    }
    setTouchStartX(null);
  };

  return (
    <div className="space-y-3">
      {/* Main Image */}
      <div
        className="relative aspect-[4/5] touch-pan-y overflow-hidden rounded-2xl bg-blush"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <img
          src={getOptimizedImageUrl(list[currentIndex], 'full')}
          alt={`${productName} - Image ${currentIndex + 1}`}
          loading="eager"
          className="h-full w-full select-none object-cover"
        />

        {/* Navigation Arrows (Desktop) */}
        {list.length > 1 && (
          <>
            <button
              onClick={goToPrevious}
              className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 text-ink shadow-md transition-colors hover:bg-surface sm:flex"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={goToNext}
              className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 text-ink shadow-md transition-colors hover:bg-surface sm:flex"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Image Counter */}
        {list.length > 1 && (
          <div className="absolute bottom-3 right-3 rounded-full bg-plum/70 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
            {currentIndex + 1} / {list.length}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {list.length > 1 && (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {list.map((image, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`aspect-[4/5] overflow-hidden rounded-lg border-2 transition-colors ${
                index === currentIndex
                  ? 'border-raspberry'
                  : 'border-transparent hover:border-line'
              }`}
              aria-label={`View image ${index + 1}`}
            >
              <img
                src={getOptimizedImageUrl(image, 'thumbnail')}
                alt={`Thumbnail ${index + 1}`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
