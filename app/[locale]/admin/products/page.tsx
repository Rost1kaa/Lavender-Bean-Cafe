import {getTranslations} from "next-intl/server";
import {prisma} from "@/lib/prisma";
import {ProductManager} from "@/components/admin/product-manager";

type ProductCategory = Awaited<ReturnType<typeof prisma.category.findMany>>[number];
type ProductItem = Awaited<ReturnType<typeof prisma.product.findMany>>[number];

export default async function AdminProductsPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const t = await getTranslations();
  const [categories, products] = await Promise.all([
    prisma.category.findMany({orderBy: {sortOrder: "asc"}}),
    prisma.product.findMany({orderBy: {createdAt: "desc"}}),
  ]);

  const copy =
    locale === "en"
      ? {
          title: "Products",
          subtitle: "Create, update, and maintain menu products with full bilingual content.",
        }
      : {
          title: "პროდუქტები",
          subtitle: "შექმენით, განაახლეთ და მართეთ მენიუს პროდუქტები ორენოვანი აღწერებით.",
        };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold text-zinc-900">{copy.title || t("admin.products")}</h1>
        <p className="text-sm text-zinc-600">{copy.subtitle}</p>
      </div>
      <ProductManager
        categories={categories.map((category: ProductCategory) => ({
          id: category.id,
          name_ka: category.name_ka,
          name_en: category.name_en,
        }))}
        products={products.map((product: ProductItem) => ({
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
