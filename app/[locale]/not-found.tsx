import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {Button} from "@/components/ui/button";

export default async function NotFoundPage() {
  const t = await getTranslations();

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-4xl font-semibold text-zinc-900">404</h1>
      <p className="text-zinc-600">Page not found</p>
      <Button asChild>
        <Link href="/">{t("nav.home")}</Link>
      </Button>
    </div>
  );
}
