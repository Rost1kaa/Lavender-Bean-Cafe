"use client";

import {Skeleton} from "@/components/ui/skeleton";
import {Button} from "@/components/ui/button";
import {ProductCard} from "@/components/menu/product-card";

type ProductWithCategory = {
  id: string;
  title_ka: string;
  title_en: string;
  description_ka: string;
  description_en: string;
  price: number;
  slug: string;
  imageUrls: string[];
  isAvailable: boolean;
  category: {
    id: string;
    name_ka: string;
    name_en: string;
    slug: string;
    sortOrder: number;
    createdAt: Date | string;
  };
};

type ProductGridProps = {
  locale: string;
  products: ProductWithCategory[];
  isLoading: boolean;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

function getCopy(locale: string) {
  if (locale === "en") {
    return {
      emptyTitle: "No products found",
      emptyDescription: "Try changing filters or search terms.",
      loading: "Loading products...",
      page: "Page",
      previous: "Previous",
      next: "Next",
      available: "Available",
      unavailable: "Out of stock",
    };
  }

  return {
    emptyTitle: "პროდუქტები ვერ მოიძებნა",
    emptyDescription: "სცადეთ ფილტრების ან ძიების შეცვლა.",
    loading: "პროდუქტების ჩატვირთვა...",
    page: "გვერდი",
    previous: "წინა",
    next: "შემდეგი",
    available: "ხელმისაწვდომია",
    unavailable: "ამოწურულია",
  };
}

export function ProductGrid({
  locale,
  products,
  isLoading,
  page,
  totalPages,
  onPageChange,
}: ProductGridProps) {
  const copy = getCopy(locale);

  return (
    <section className="space-y-5" aria-live="polite">
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({length: 6}).map((_, index) => (
            <div key={index} className="space-y-3 rounded-2xl border border-violet-100 p-4">
              <Skeleton className="h-48 w-full rounded-xl" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/40 px-6 py-12 text-center">
          <h3 className="text-lg font-semibold text-zinc-900">{copy.emptyTitle}</h3>
          <p className="mt-2 text-sm text-zinc-600">{copy.emptyDescription}</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              locale={locale}
              labels={{
                available: copy.available,
                unavailable: copy.unavailable,
              }}
            />
          ))}
        </div>
      )}

      {!isLoading && totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-100 bg-white px-4 py-3">
          <p className="text-sm text-zinc-600">
            {copy.page} {page} / {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
            >
              {copy.previous}
            </Button>
            <Button
              size="sm"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
            >
              {copy.next}
            </Button>
          </div>
        </div>
      ) : null}

      {isLoading ? <p className="sr-only">{copy.loading}</p> : null}
    </section>
  );
}
