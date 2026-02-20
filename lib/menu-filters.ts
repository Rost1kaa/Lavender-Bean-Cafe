export const MENU_PAGE_SIZE = 9;
export const MENU_MAX_PAGE_SIZE = 24;

export const MENU_SORT_OPTIONS = [
  "popularity",
  "newest",
  "price_low_high",
  "price_high_low",
] as const;

export type MenuSortOption = (typeof MENU_SORT_OPTIONS)[number];

export type MenuPriceBounds = {
  min: number;
  max: number;
};

export type MenuFilterState = {
  q: string;
  categories: string[];
  minPrice: number | null;
  maxPrice: number | null;
  allergens: string[];
  inStock: boolean;
  sort: MenuSortOption;
  page: number;
  limit: number;
};

export type MenuSearchParamsRecord = Record<string, string | string[] | undefined>;

export const ALLERGEN_OPTIONS = [
  {
    id: "nuts",
    labelKa: "თხილეული",
    labelEn: "Nuts",
    keywords: ["თხილ", "კაკალ", "nut", "nuts", "almond", "hazelnut", "walnut", "peanut"],
  },
  {
    id: "milk",
    labelKa: "რძე",
    labelEn: "Milk",
    keywords: ["რძე", "რძის", "milk", "cream", "cheese", "butter", "lactose"],
  },
  {
    id: "gluten",
    labelKa: "გლუტენი",
    labelEn: "Gluten",
    keywords: ["გლუტენ", "ხორბ", "gluten", "wheat", "barley", "rye", "flour"],
  },
] as const;

const validSorts = new Set<MenuSortOption>(MENU_SORT_OPTIONS);
const validAllergenIds = new Set<string>(ALLERGEN_OPTIONS.map((item) => item.id));
const categorySlugPattern = /^[a-z0-9-]{1,160}$/;

function parseCsv(value: string | null) {
  if (!value) {
    return [];
  }

  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseBoolean(value: string | null) {
  if (!value) {
    return false;
  }

  const normalized = value.trim().toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "yes";
}

function parseNumber(value: string | null) {
  if (!value) {
    return null;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return null;
  }

  return parsed;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function parsePositiveInt(value: string | null, fallback: number) {
  if (!value) {
    return fallback;
  }

  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return fallback;
  }

  return parsed;
}

export function toUrlSearchParams(input: MenuSearchParamsRecord) {
  const search = new URLSearchParams();

  for (const [key, rawValue] of Object.entries(input)) {
    if (rawValue === undefined) {
      continue;
    }

    if (Array.isArray(rawValue)) {
      if (rawValue.length > 0) {
        search.set(key, rawValue.join(","));
      }
      continue;
    }

    search.set(key, rawValue);
  }

  return search;
}

export function parseMenuFiltersFromSearchParams(
  searchParams: URLSearchParams,
  priceBounds?: MenuPriceBounds,
): MenuFilterState {
  const q = searchParams.get("q")?.trim() ?? "";

  const categories = parseCsv(searchParams.get("categories")).filter((slug) =>
    categorySlugPattern.test(slug),
  );

  const allergens = parseCsv(searchParams.get("allergens")).filter((item) =>
    validAllergenIds.has(item),
  );

  const rawMinPrice = parseNumber(searchParams.get("minPrice"));
  const rawMaxPrice = parseNumber(searchParams.get("maxPrice"));

  let minPrice = rawMinPrice;
  let maxPrice = rawMaxPrice;

  if (priceBounds) {
    if (minPrice !== null) {
      minPrice = clamp(minPrice, priceBounds.min, priceBounds.max);
    }
    if (maxPrice !== null) {
      maxPrice = clamp(maxPrice, priceBounds.min, priceBounds.max);
    }
  }

  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  const inStock = parseBoolean(searchParams.get("inStock"));

  const rawSort = searchParams.get("sort");
  const sort: MenuSortOption =
    rawSort && validSorts.has(rawSort as MenuSortOption)
      ? (rawSort as MenuSortOption)
      : "newest";

  const page = parsePositiveInt(searchParams.get("page"), 1);
  const limit = Math.min(
    MENU_MAX_PAGE_SIZE,
    parsePositiveInt(searchParams.get("limit"), MENU_PAGE_SIZE),
  );

  return {
    q,
    categories,
    minPrice,
    maxPrice,
    allergens,
    inStock,
    sort,
    page,
    limit,
  };
}

export function buildMenuSearchParams(
  filters: MenuFilterState,
  priceBounds?: MenuPriceBounds,
) {
  const params = new URLSearchParams();

  if (filters.q.trim().length > 0) {
    params.set("q", filters.q.trim());
  }

  if (filters.categories.length > 0) {
    params.set("categories", filters.categories.join(","));
  }

  const minPrice = filters.minPrice;
  const maxPrice = filters.maxPrice;

  if (minPrice !== null) {
    const shouldIncludeMin = !priceBounds || minPrice > priceBounds.min;
    if (shouldIncludeMin) {
      params.set("minPrice", String(minPrice));
    }
  }

  if (maxPrice !== null) {
    const shouldIncludeMax = !priceBounds || maxPrice < priceBounds.max;
    if (shouldIncludeMax) {
      params.set("maxPrice", String(maxPrice));
    }
  }

  if (filters.allergens.length > 0) {
    params.set("allergens", filters.allergens.join(","));
  }

  if (filters.inStock) {
    params.set("inStock", "1");
  }

  if (filters.sort !== "newest") {
    params.set("sort", filters.sort);
  }

  if (filters.page > 1) {
    params.set("page", String(filters.page));
  }

  if (filters.limit !== MENU_PAGE_SIZE) {
    params.set("limit", String(filters.limit));
  }

  return params;
}
