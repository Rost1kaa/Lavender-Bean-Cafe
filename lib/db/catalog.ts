import {cache} from "react";
import {type Prisma} from "@prisma/client";
import {prisma} from "@/lib/prisma";
import {withPrismaReadRetry} from "@/lib/prisma-retry";
import {
  ALLERGEN_OPTIONS,
  type MenuFilterState,
  type MenuPriceBounds,
  type MenuSortOption,
} from "@/lib/menu-filters";

export const getCategories = cache(async () => {
  return withPrismaReadRetry(() =>
    prisma.category.findMany({
      orderBy: [{sortOrder: "asc"}, {createdAt: "asc"}],
    }),
  );
});

export const getProducts = cache(async (categorySlug?: string) => {
  return withPrismaReadRetry(() =>
    prisma.product.findMany({
      where: {
        ...(categorySlug ? {category: {slug: categorySlug}} : {}),
      },
      include: {
        category: true,
      },
      orderBy: {createdAt: "desc"},
    }),
  );
});

export const getFeaturedProducts = cache(async () => {
  return withPrismaReadRetry(() =>
    prisma.product.findMany({
      where: {
        isAvailable: true,
      },
      include: {
        category: true,
      },
      take: 6,
      orderBy: {updatedAt: "desc"},
    }),
  );
});

export const getProductBySlug = cache(async (slug: string) => {
  return withPrismaReadRetry(() =>
    prisma.product.findUnique({
      where: {slug},
      include: {category: true},
    }),
  );
});

export async function getRelatedProductsByCategory(
  categoryId: string,
  excludeProductId: string,
  limit = 3,
) {
  return withPrismaReadRetry(() =>
    prisma.product.findMany({
      where: {
        categoryId,
        id: {
          not: excludeProductId,
        },
      },
      include: {
        category: true,
      },
      orderBy: [{updatedAt: "desc"}, {createdAt: "desc"}],
      take: limit,
    }),
  );
}

function getMenuOrderBy(sort: MenuSortOption): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "price_low_high":
      return [{price: "asc"}, {createdAt: "desc"}];
    case "price_high_low":
      return [{price: "desc"}, {createdAt: "desc"}];
    case "popularity":
      return [{updatedAt: "desc"}, {createdAt: "desc"}];
    case "newest":
    default:
      return [{createdAt: "desc"}];
  }
}

function buildMenuWhere(filters: MenuFilterState): Prisma.ProductWhereInput {
  const conditions: Prisma.ProductWhereInput[] = [];

  if (filters.q.trim().length > 0) {
    const query = filters.q.trim();

    conditions.push({
      OR: [
        {title_ka: {contains: query, mode: "insensitive"}},
        {title_en: {contains: query, mode: "insensitive"}},
        {description_ka: {contains: query, mode: "insensitive"}},
        {description_en: {contains: query, mode: "insensitive"}},
      ],
    });
  }

  if (filters.categories.length > 0) {
    conditions.push({
      category: {
        slug: {in: filters.categories},
      },
    });
  }

  if (filters.minPrice !== null || filters.maxPrice !== null) {
    conditions.push({
      price: {
        ...(filters.minPrice !== null ? {gte: filters.minPrice} : {}),
        ...(filters.maxPrice !== null ? {lte: filters.maxPrice} : {}),
      },
    });
  }

  if (filters.inStock) {
    conditions.push({isAvailable: true});
  }

  if (filters.allergens.length > 0) {
    for (const allergenId of filters.allergens) {
      const option = ALLERGEN_OPTIONS.find((item) => item.id === allergenId);
      if (!option) {
        continue;
      }

      const keywordConditions: Prisma.ProductWhereInput[] = option.keywords.flatMap((keyword) => [
        {allergens_ka: {contains: keyword, mode: "insensitive"}},
        {allergens_en: {contains: keyword, mode: "insensitive"}},
      ]);

      if (keywordConditions.length > 0) {
        conditions.push({OR: keywordConditions});
      }
    }
  }

  if (conditions.length === 0) {
    return {};
  }

  return {AND: conditions};
}

export async function getFilteredProducts(filters: MenuFilterState) {
  const where = buildMenuWhere(filters);
  const orderBy = getMenuOrderBy(filters.sort);

  const items = await withPrismaReadRetry(() =>
    prisma.product.findMany({
      where,
      include: {category: true},
      orderBy,
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
    }),
  );
  const total = await withPrismaReadRetry(() => prisma.product.count({where}));

  const totalPages = total === 0 ? 0 : Math.ceil(total / filters.limit);

  return {
    items,
    total,
    page: filters.page,
    limit: filters.limit,
    totalPages,
    hasMore: totalPages > 0 && filters.page < totalPages,
  };
}

export const getMenuPriceBounds = cache(async (): Promise<MenuPriceBounds> => {
  const aggregate = await withPrismaReadRetry(() =>
    prisma.product.aggregate({
      _min: {price: true},
      _max: {price: true},
    }),
  );

  if (!aggregate._min.price || !aggregate._max.price) {
    return {min: 0, max: 100};
  }

  const min = Math.floor(Number(aggregate._min.price));
  const max = Math.ceil(Number(aggregate._max.price));

  return {
    min,
    max: Math.max(min + 1, max),
  };
});
