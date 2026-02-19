import {getTranslations} from "next-intl/server";
import {getCategories, getProducts} from "@/lib/db/catalog";
import {MenuCategoryTabs} from "@/components/menu/menu-category-tabs";
import {ProductCard} from "@/components/menu/product-card";

export const revalidate = 300;

export default async function MenuPage({
  params,
  searchParams,
}: {
  params: Promise<{locale: string}>;
  searchParams: Promise<{category?: string}>;
}) {
  const [{locale}, {category}] = await Promise.all([params, searchParams]);
  const t = await getTranslations();

  const [categories, products] = await Promise.all([getCategories(), getProducts(category)]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 md:px-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-zinc-900">{t("menuPage.title")}</h1>
        <p className="text-zinc-600">{t("menuPage.subtitle")}</p>
      </div>

      <MenuCategoryTabs
        locale={locale}
        current={category ?? "all"}
        categories={categories.map((item) => ({
          slug: item.slug,
          name_ka: item.name_ka,
          name_en: item.name_en,
        }))}
      />

      {products.length === 0 ? (
        <p className="rounded-lg border border-dashed border-violet-200 p-12 text-center text-zinc-500">
          {t("menuPage.empty")}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              locale={locale}
              labels={{
                available: t("common.available"),
                unavailable: t("common.unavailable"),
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

