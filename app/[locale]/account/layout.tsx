import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {requireUser} from "@/lib/auth";
import {Button} from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AccountLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  await requireUser(locale);
  const t = await getTranslations();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 md:px-6">
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href="/account/profile">{t("account.profile")}</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href="/account/orders">{t("account.orders")}</Link>
        </Button>
      </div>
      {children}
    </div>
  );
}

