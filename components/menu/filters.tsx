"use client";

import {Search, SlidersHorizontal} from "lucide-react";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {
  ALLERGEN_OPTIONS,
  type MenuFilterState,
  type MenuPriceBounds,
  type MenuSortOption,
} from "@/lib/menu-filters";
import {cn} from "@/lib/utils";

type MenuCategoryOption = {
  slug: string;
  name_ka: string;
  name_en: string;
};

type MenuFiltersProps = {
  locale: string;
  categories: MenuCategoryOption[];
  priceBounds: MenuPriceBounds;
  filters: MenuFilterState;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onFiltersChange: (
    next: Partial<MenuFilterState>,
    options?: {
      resetPage?: boolean;
    },
  ) => void;
  onReset: () => void;
};

function getCopy(locale: string) {
  if (locale === "en") {
    return {
      title: "Filters",
      search: "Search by title or description",
      categories: "Categories",
      priceRange: "Price range",
      minPrice: "Min price",
      maxPrice: "Max price",
      allergens: "Allergens",
      inStock: "In stock only",
      sort: "Sort",
      reset: "Reset filters",
      sortOptions: {
        popularity: "Popularity",
        newest: "Newest",
        price_low_high: "Price: low to high",
        price_high_low: "Price: high to low",
      } satisfies Record<MenuSortOption, string>,
    };
  }

  return {
    title: "ფილტრები",
    search: "ძიება სახელით ან აღწერით",
    categories: "კატეგორიები",
    priceRange: "ფასის დიაპაზონი",
    minPrice: "მინ. ფასი",
    maxPrice: "მაქს. ფასი",
    allergens: "ალერგენები",
    inStock: "მხოლოდ ხელმისაწვდომი",
    sort: "დალაგება",
    reset: "ფილტრების გასუფთავება",
    sortOptions: {
      popularity: "პოპულარობით",
      newest: "უახლესი",
      price_low_high: "ფასი: დაბლიდან მაღლა",
      price_high_low: "ფასი: მაღლიდან დაბლა",
    } satisfies Record<MenuSortOption, string>,
  };
}

export function MenuFilters({
  locale,
  categories,
  priceBounds,
  filters,
  searchValue,
  onSearchChange,
  onFiltersChange,
  onReset,
}: MenuFiltersProps) {
  const copy = getCopy(locale);

  const currentMin = filters.minPrice ?? priceBounds.min;
  const currentMax = filters.maxPrice ?? priceBounds.max;

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="inline-flex items-center gap-2 text-base font-semibold text-zinc-900">
          <SlidersHorizontal className="h-4 w-4 text-violet-600" />
          {copy.title}
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="h-auto max-w-full whitespace-normal px-2 py-1 text-right leading-snug"
        >
          {copy.reset}
        </Button>
      </div>

      <div className="space-y-2">
        <label htmlFor="menu-search" className="text-sm font-medium text-zinc-700">
          {copy.search}
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            id="menu-search"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={copy.search}
            className="pl-9"
          />
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium text-zinc-700">{copy.categories}</p>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const selected = filters.categories.includes(category.slug);

            return (
              <button
                key={category.slug}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  const nextCategories = selected
                    ? filters.categories.filter((item) => item !== category.slug)
                    : [...filters.categories, category.slug];

                  onFiltersChange({categories: nextCategories});
                }}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-sm transition-colors",
                  selected
                    ? "border-violet-300 bg-violet-100 text-violet-700"
                    : "border-violet-100 bg-white text-zinc-600 hover:border-violet-200 hover:bg-violet-50",
                )}
              >
                {locale === "ka" ? category.name_ka : category.name_en}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium text-zinc-700">{copy.priceRange}</p>
        <div className="space-y-2 rounded-xl border border-violet-100 bg-violet-50/40 p-3">
          <div className="space-y-1">
            <label className="text-xs text-zinc-600">{copy.minPrice}</label>
            <input
              type="range"
              min={priceBounds.min}
              max={priceBounds.max}
              value={currentMin}
              onChange={(event) => {
                const nextMin = Number(event.target.value);
                onFiltersChange({
                  minPrice: Math.min(nextMin, currentMax),
                  maxPrice: Math.max(currentMax, nextMin),
                });
              }}
              className="w-full accent-violet-500"
              aria-label={copy.minPrice}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-zinc-600">{copy.maxPrice}</label>
            <input
              type="range"
              min={priceBounds.min}
              max={priceBounds.max}
              value={currentMax}
              onChange={(event) => {
                const nextMax = Number(event.target.value);
                onFiltersChange({
                  minPrice: Math.min(currentMin, nextMax),
                  maxPrice: Math.max(nextMax, currentMin),
                });
              }}
              className="w-full accent-violet-500"
              aria-label={copy.maxPrice}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              min={priceBounds.min}
              max={priceBounds.max}
              value={currentMin}
              onChange={(event) => {
                if (!event.target.value) {
                  onFiltersChange({minPrice: null});
                  return;
                }

                const parsed = Number(event.target.value);
                if (!Number.isFinite(parsed)) {
                  return;
                }

                const bounded = Math.min(Math.max(parsed, priceBounds.min), currentMax);
                onFiltersChange({minPrice: bounded});
              }}
            />
            <Input
              type="number"
              min={priceBounds.min}
              max={priceBounds.max}
              value={currentMax}
              onChange={(event) => {
                if (!event.target.value) {
                  onFiltersChange({maxPrice: null});
                  return;
                }

                const parsed = Number(event.target.value);
                if (!Number.isFinite(parsed)) {
                  return;
                }

                const bounded = Math.max(Math.min(parsed, priceBounds.max), currentMin);
                onFiltersChange({maxPrice: bounded});
              }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium text-zinc-700">{copy.allergens}</p>
        <div className="space-y-2">
          {ALLERGEN_OPTIONS.map((option) => {
            const selected = filters.allergens.includes(option.id);
            return (
              <label
                key={option.id}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-violet-100 px-3 py-2 text-sm text-zinc-700 transition-colors hover:bg-violet-50"
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => {
                    const nextAllergens = selected
                      ? filters.allergens.filter((item) => item !== option.id)
                      : [...filters.allergens, option.id];

                    onFiltersChange({allergens: nextAllergens});
                  }}
                  className="h-4 w-4 rounded border-violet-300 text-violet-600 focus:ring-violet-300"
                />
                {locale === "ka" ? option.labelKa : option.labelEn}
              </label>
            );
          })}
        </div>
      </div>

      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-violet-100 bg-white px-3 py-2 text-sm text-zinc-700">
        {copy.inStock}
        <input
          type="checkbox"
          checked={filters.inStock}
          onChange={(event) => onFiltersChange({inStock: event.target.checked})}
          className="h-4 w-4 rounded border-violet-300 text-violet-600 focus:ring-violet-300"
        />
      </label>

      <div className="space-y-2">
        <label className="text-sm font-medium text-zinc-700" htmlFor="menu-sort">
          {copy.sort}
        </label>
        <select
          id="menu-sort"
          value={filters.sort}
          onChange={(event) => onFiltersChange({sort: event.target.value as MenuSortOption})}
          className="h-10 w-full rounded-xl border border-violet-200 bg-white px-3 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-violet-300"
        >
          <option value="popularity">{copy.sortOptions.popularity}</option>
          <option value="newest">{copy.sortOptions.newest}</option>
          <option value="price_low_high">{copy.sortOptions.price_low_high}</option>
          <option value="price_high_low">{copy.sortOptions.price_high_low}</option>
        </select>
      </div>
    </div>
  );
}
