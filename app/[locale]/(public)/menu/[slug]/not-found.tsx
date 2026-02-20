import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {Button} from "@/components/ui/button";

export default async function ProductNotFound() {
  const t = await getTranslations();

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl items-center justify-center px-4 py-12">
      <div className="w-full rounded-3xl border border-dashed border-violet-200 bg-violet-50/50 p-8 text-center shadow-sm">
        <h1 className="text-3xl font-semibold text-zinc-900">{t("product.notFound")}</h1>
        <p className="mt-2 text-sm text-zinc-600">{t("menuPage.subtitle")}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Button asChild variant="outline">
            <Link href="/menu">{t("common.back")}</Link>
          </Button>
          <Button asChild>
            <Link href="/menu">{t("common.menu")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
