import {getTranslations} from "next-intl/server";
import {prisma} from "@/lib/prisma";
import {ProductManager} from "@/components/admin/product-manager";

export default async function AdminProductsPage() {
  const t = await getTranslations();
  const [categories, products] = await Promise.all([
    prisma.category.findMany({orderBy: {sortOrder: "asc"}}),
    prisma.product.findMany({orderBy: {createdAt: "desc"}}),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold text-zinc-900">{t("admin.products")}</h1>
      <ProductManager
        categories={categories.map((category) => ({
          id: category.id,
          name_ka: category.name_ka,
          name_en: category.name_en,
        }))}
        products={products.map((product) => ({
          id: product.id,
          title_ka: product.title_ka,
          title_en: product.title_en,
          description_ka: product.description_ka,
          description_en: product.description_en,
          allergens_ka: product.allergens_ka,
          allergens_en: product.allergens_en,
          ingredients_ka: product.ingredients_ka,
          ingredients_en: product.ingredients_en,
          price: Number(product.price),
          categoryId: product.categoryId,
          slug: product.slug,
          imageUrls: product.imageUrls,
          isAvailable: product.isAvailable,
        }))}
      />
    </div>
  );
}
