import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {requireAdmin} from "@/lib/auth";
import {Button} from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  await requireAdmin(locale);
  const t = await getTranslations();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 md:px-6">
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/dashboard">{t("admin.dashboard")}</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/categories">{t("admin.categories")}</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/products">{t("admin.products")}</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/orders">{t("admin.orders")}</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/messages">{t("admin.messages")}</Link>
        </Button>
      </div>
      {children}
    </div>
  );
}

