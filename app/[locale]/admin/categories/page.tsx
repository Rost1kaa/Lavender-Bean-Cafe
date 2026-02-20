import {getTranslations} from "next-intl/server";
import {prisma} from "@/lib/prisma";
import {CategoryManager} from "@/components/admin/category-manager";

type CategoryItem = Awaited<ReturnType<typeof prisma.category.findMany>>[number];

export default async function AdminCategoriesPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const t = await getTranslations();
  const categories = await prisma.category.findMany({
    orderBy: [{sortOrder: "asc"}, {createdAt: "asc"}],
  });

  const copy =
    locale === "en"
      ? {
          title: "Categories",
          subtitle: "Organize the menu structure and display order.",
        }
      : {
          title: "კატეგორიები",
          subtitle: "დაალაგეთ მენიუს კატეგორიები და მათი ჩვენების რიგი.",
        };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold text-zinc-900">{copy.title || t("admin.categories")}</h1>
        <p className="text-sm text-zinc-600">{copy.subtitle}</p>
      </div>
      <CategoryManager
        initialCategories={categories.map((category: CategoryItem) => ({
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
