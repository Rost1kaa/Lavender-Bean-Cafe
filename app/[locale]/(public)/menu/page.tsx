import {getTranslations} from "next-intl/server";
import {getCategories, getFilteredProducts, getMenuPriceBounds} from "@/lib/db/catalog";
import {MenuFiltersClient} from "@/components/menu/menu-filters-client";
import {parseMenuFiltersFromSearchParams, toUrlSearchParams} from "@/lib/menu-filters";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type MenuCategory = Awaited<ReturnType<typeof getCategories>>[number];

export default async function MenuPage({
  params,
  searchParams,
}: {
  params: Promise<{locale: string}>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{locale}, rawSearchParams] = await Promise.all([params, searchParams]);
  const t = await getTranslations();

  const [categories, priceBounds] = await Promise.all([getCategories(), getMenuPriceBounds()]);
  const filters = parseMenuFiltersFromSearchParams(toUrlSearchParams(rawSearchParams), priceBounds);
  const result = await getFilteredProducts(filters);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 md:px-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-zinc-900">{t("menuPage.title")}</h1>
        <p className="text-zinc-600">{t("menuPage.subtitle")}</p>
      </div>

      <MenuFiltersClient
        locale={locale}
        categories={categories.map((item: MenuCategory) => ({
          slug: item.slug,
          name_ka: item.name_ka,
          name_en: item.name_en,
        }))}
        priceBounds={priceBounds}
        initialFilters={filters}
        initialData={{
          items: result.items.map((item: (typeof result.items)[number]) => ({
            ...item,
            price: Number(item.price),
          })),
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          hasMore: result.hasMore,
        }}
      />
    </div>
  );
}
