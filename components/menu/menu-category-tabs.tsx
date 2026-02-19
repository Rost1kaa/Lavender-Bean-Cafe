"use client";

import {useTranslations} from "next-intl";
import {usePathname, useRouter} from "next/navigation";
import {Tabs, TabsList, TabsTrigger} from "@/components/ui/tabs";

type CategoryTab = {
  slug: string;
  name_ka: string;
  name_en: string;
};

export function MenuCategoryTabs({
  categories,
  locale,
  current,
}: {
  categories: CategoryTab[];
  locale: string;
  current: string;
}) {
  const t = useTranslations("menuPage");
  const router = useRouter();
  const pathname = usePathname();

  return (
    <Tabs
      value={current || "all"}
      onValueChange={(next) => {
        const url = next === "all" ? pathname : `${pathname}?category=${next}`;
        router.push(url);
      }}
      className="w-full"
    >
      <TabsList className="h-auto flex-wrap justify-start gap-2 bg-transparent p-0">
        <TabsTrigger value="all" className="rounded-full border border-violet-200 px-4 py-2">
          {t("all")}
        </TabsTrigger>
        {categories.map((category) => (
          <TabsTrigger
            key={category.slug}
            value={category.slug}
            className="rounded-full border border-violet-200 px-4 py-2"
          >
            {locale === "ka" ? category.name_ka : category.name_en}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
