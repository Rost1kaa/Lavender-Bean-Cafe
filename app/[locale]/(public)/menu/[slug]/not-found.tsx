import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {Button} from "@/components/ui/button";

export default async function ProductNotFound() {
  const t = await getTranslations();

  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-2xl flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-3xl font-semibold text-zinc-900">{t("product.notFound")}</h1>
      <Button asChild>
        <Link href="/menu">{t("common.menu")}</Link>
      </Button>
    </div>
  );
}
