import {cache} from "react";
import {prisma} from "@/lib/prisma";

export const getCategories = cache(async () => {
  return prisma.category.findMany({
    orderBy: [{sortOrder: "asc"}, {createdAt: "asc"}],
  });
});

export const getProducts = cache(async (categorySlug?: string) => {
  return prisma.product.findMany({
    where: {
      ...(categorySlug ? {category: {slug: categorySlug}} : {}),
    },
    include: {
      category: true,
    },
    orderBy: {createdAt: "desc"},
  });
});

export const getFeaturedProducts = cache(async () => {
  return prisma.product.findMany({
    where: {
      isAvailable: true,
    },
    include: {
      category: true,
    },
    take: 6,
    orderBy: {updatedAt: "desc"},
  });
});

export const getProductBySlug = cache(async (slug: string) => {
  return prisma.product.findUnique({
    where: {slug},
    include: {category: true},
  });
});
