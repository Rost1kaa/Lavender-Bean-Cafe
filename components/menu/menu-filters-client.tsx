"use client";

import {Filter} from "lucide-react";
import {usePathname} from "next/navigation";
import {useCallback, useEffect, useMemo, useState} from "react";
import {Button} from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {MenuFilters} from "@/components/menu/filters";
import {ProductGrid} from "@/components/menu/product-grid";
import {
  buildMenuSearchParams,
  parseMenuFiltersFromSearchParams,
  type MenuFilterState,
  type MenuPriceBounds,
} from "@/lib/menu-filters";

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

type MenuCategoryOption = {
  slug: string;
  name_ka: string;
  name_en: string;
};

type MenuData = {
  items: ProductWithCategory[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
};

type MenuFiltersClientProps = {
  locale: string;
  categories: MenuCategoryOption[];
  priceBounds: MenuPriceBounds;
  initialData: MenuData;
  initialFilters: MenuFilterState;
};

function getCopy(locale: string) {
  if (locale === "en") {
    return {
      mobileFilters: "Open filters",
      mobileFiltersTitle: "Filter products",
      mobileFiltersDescription: "Refine products by category, price, stock, and allergens.",
      resultCount: (count: number) => `Found ${count} products`,
      loadingError: "Products could not be loaded. Please try again.",
    };
  }

  return {
    mobileFilters: "ფილტრების გახსნა",
    mobileFiltersTitle: "პროდუქტების გაფილტვრა",
    mobileFiltersDescription: "აირჩიეთ კატეგორიები, ფასი, მარაგი და ალერგენები.",
    resultCount: (count: number) => `ნაპოვნია ${count} პროდუქტი`,
    loadingError: "პროდუქტების ჩატვირთვა ვერ მოხერხდა. სცადეთ თავიდან.",
  };
}

export function MenuFiltersClient({
  locale,
  categories,
  priceBounds,
  initialData,
  initialFilters,
}: MenuFiltersClientProps) {
  const copy = getCopy(locale);
  const pathname = usePathname();

  const [data, setData] = useState<MenuData>(initialData);
  const [filterState, setFilterState] = useState<MenuFilterState>(initialFilters);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState(initialFilters.q);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const queryString = useMemo(
    () => buildMenuSearchParams(filterState, priceBounds).toString(),
    [filterState, priceBounds],
  );

  const updateUrl = useCallback(
    (nextFilters: MenuFilterState) => {
      const nextParams = buildMenuSearchParams(nextFilters, priceBounds);
      const nextQuery = nextParams.toString();
      const href = nextQuery ? `${pathname}?${nextQuery}` : pathname;
      window.history.replaceState(null, "", href);
    },
    [pathname, priceBounds],
  );

  const handleFiltersChange = useCallback(
    (
      next: Partial<MenuFilterState>,
      options?: {
        resetPage?: boolean;
      },
    ) => {
      const shouldResetPage = options?.resetPage ?? true;
      const nextFilters: MenuFilterState = {
        ...filterState,
        ...next,
        page: shouldResetPage ? 1 : (next.page ?? filterState.page),
      };

      setFilterState(nextFilters);
      updateUrl(nextFilters);
    },
    [filterState, updateUrl],
  );

  useEffect(() => {
    setSearchValue(filterState.q);
  }, [filterState.q]);

  useEffect(() => {
    if (searchValue === filterState.q) {
      return;
    }

    const timeout = window.setTimeout(() => {
      handleFiltersChange({q: searchValue.trim()});
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [filterState.q, handleFiltersChange, searchValue]);

  useEffect(() => {
    const onPopState = () => {
      const fromUrl = parseMenuFiltersFromSearchParams(
        new URLSearchParams(window.location.search),
        priceBounds,
      );
      setFilterState(fromUrl);
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [priceBounds]);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      void (async () => {
        setIsLoading(true);
        setErrorMessage(null);
        try {
          const endpoint = queryString ? `/api/products?${queryString}` : "/api/products";
          const response = await fetch(endpoint, {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          });

          if (!response.ok) {
            throw new Error("request_failed");
          }

          const payload = (await response.json()) as MenuData;
          setData(payload);
        } catch (error) {
          if (controller.signal.aborted) {
            return;
          }

          console.error(error);
          setErrorMessage(copy.loadingError);
        } finally {
          if (!controller.signal.aborted) {
            setIsLoading(false);
          }
        }
      })();
    }, 180);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [copy.loadingError, queryString]);

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <aside className="sticky top-24 hidden h-fit rounded-2xl border border-violet-100 bg-white p-4 shadow-sm lg:block">
        <MenuFilters
          locale={locale}
          categories={categories}
          priceBounds={priceBounds}
          filters={filterState}
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          onFiltersChange={handleFiltersChange}
          onReset={() => {
            setSearchValue("");
            const resetFilters: MenuFilterState = {
              q: "",
              categories: [],
              minPrice: null,
              maxPrice: null,
              allergens: [],
              inStock: false,
              sort: "newest",
              page: 1,
              limit: filterState.limit,
            };
            setFilterState(resetFilters);
            updateUrl(resetFilters);
          }}
        />
      </aside>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-violet-100 bg-white px-4 py-3 shadow-sm">
          <p className="text-sm font-medium text-zinc-700">{copy.resultCount(data.total)}</p>

          <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 lg:hidden" aria-label={copy.mobileFilters}>
                <Filter className="h-4 w-4" />
                {copy.mobileFilters}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="overflow-y-auto sm:max-w-sm">
              <SheetHeader className="mb-4">
                <SheetTitle>{copy.mobileFiltersTitle}</SheetTitle>
                <SheetDescription>{copy.mobileFiltersDescription}</SheetDescription>
              </SheetHeader>
              <MenuFilters
                locale={locale}
                categories={categories}
                priceBounds={priceBounds}
                filters={filterState}
                searchValue={searchValue}
                onSearchChange={setSearchValue}
                onFiltersChange={handleFiltersChange}
                onReset={() => {
                  setSearchValue("");
                  const resetFilters: MenuFilterState = {
                    q: "",
                    categories: [],
                    minPrice: null,
                    maxPrice: null,
                    allergens: [],
                    inStock: false,
                    sort: "newest",
                    page: 1,
                    limit: filterState.limit,
                  };
                  setFilterState(resetFilters);
                  updateUrl(resetFilters);
                }}
              />
            </SheetContent>
          </Sheet>
        </div>

        {errorMessage ? (
          <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </p>
        ) : null}

        <ProductGrid
          locale={locale}
          products={data.items}
          isLoading={isLoading}
          page={filterState.page}
          totalPages={data.totalPages}
          onPageChange={(nextPage) => {
            if (nextPage < 1 || nextPage > data.totalPages) {
              return;
            }

            handleFiltersChange({page: nextPage}, {resetPage: false});
          }}
        />
      </div>
    </div>
  );
}
