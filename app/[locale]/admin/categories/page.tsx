import {getTranslations} from "next-intl/server";
import {prisma} from "@/lib/prisma";
import {CategoryManager} from "@/components/admin/category-manager";

export default async function AdminCategoriesPage() {
  const t = await getTranslations();
  const categories = await prisma.category.findMany({
    orderBy: [{sortOrder: "asc"}, {createdAt: "asc"}],
  });

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold text-zinc-900">{t("admin.categories")}</h1>
      <CategoryManager
        initialCategories={categories.map((category) => ({
          id: category.id,
          name_ka: category.name_ka,
          name_en: category.name_en,
          slug: category.slug,
          sortOrder: category.sortOrder,
        }))}
      />
    </div>
  );
}
