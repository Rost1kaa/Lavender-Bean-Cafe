"use client";

import Image from "next/image";
import {useEffect, useMemo, useRef, useState} from "react";
import {cn} from "@/lib/utils";

const FALLBACK_IMAGE = "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg";

type ProductGalleryProps = {
  images: string[];
  title: string;
  locale: string;
};

function getCopy(locale: string) {
  if (locale === "en") {
    return {
      galleryLabel: "Product image gallery",
      thumbnailAlt: "Product thumbnail",
      mainImageAlt: "Main product image",
    };
  }

  return {
    galleryLabel: "პროდუქტის სურათების გალერეა",
    thumbnailAlt: "პროდუქტის მინიატურა",
    mainImageAlt: "მთავარი სურათი",
  };
}

export function ProductGallery({images, title, locale}: ProductGalleryProps) {
  const copy = getCopy(locale);
  const timeoutRef = useRef<number | null>(null);
  const normalizedImages = useMemo(() => {
    const cleaned = images.filter((image) => image.trim().length > 0);
    return cleaned.length > 0 ? cleaned : [FALLBACK_IMAGE];
  }, [images]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const safeActiveIndex = Math.min(activeIndex, normalizedImages.length - 1);
  const activeImage = normalizedImages[safeActiveIndex] ?? FALLBACK_IMAGE;

  const handleSelect = (index: number) => {
    if (index === safeActiveIndex || index < 0 || index >= normalizedImages.length) {
      return;
    }

    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }

    setIsFading(true);
    timeoutRef.current = window.setTimeout(() => {
      setActiveIndex(index);
      setIsFading(false);
    }, 130);
  };

  return (
    <section aria-label={copy.galleryLabel} className="space-y-4">
      <div className="group relative aspect-[4/3] overflow-hidden rounded-3xl border border-violet-100 bg-violet-50 shadow-sm">
        <Image
          key={activeImage}
          src={activeImage}
          alt={`${title} - ${copy.mainImageAlt}`}
          fill
          priority
          className={cn(
            "object-cover transition-all duration-500 ease-out",
            "md:group-hover:scale-[1.04]",
            isFading ? "opacity-0" : "opacity-100",
          )}
          sizes="(max-width: 1024px) 100vw, 58vw"
        />
      </div>

      {normalizedImages.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {normalizedImages.map((image, index) => {
            const isActive = index === safeActiveIndex;

            return (
              <button
                type="button"
                key={`${image}-${index}`}
                aria-label={`${copy.thumbnailAlt} ${index + 1}`}
                aria-pressed={isActive}
                onClick={() => handleSelect(index)}
                className={cn(
                  "relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border bg-violet-50 transition-all duration-300",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300",
                  isActive
                    ? "border-violet-400 ring-2 ring-violet-200"
                    : "border-violet-100 opacity-80 hover:-translate-y-0.5 hover:opacity-100",
                )}
              >
                <Image
                  src={image}
                  alt={`${title} - ${copy.thumbnailAlt} ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
