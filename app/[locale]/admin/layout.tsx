import {getTranslations} from "next-intl/server";
import {requireAdmin} from "@/lib/auth";
import {AdminNav} from "@/components/admin/admin-nav";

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
  const copy =
    locale === "en"
      ? {
          title: "Admin panel",
          subtitle: "Manage categories, products, orders, and customer messages.",
        }
      : {
          title: "ადმინის პანელი",
          subtitle: "მართეთ კატეგორიები, პროდუქტები, შეკვეთები და მომხმარებლის შეტყობინებები.",
        };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 md:px-6">
      <section className="space-y-4">
        <div className="rounded-3xl border border-violet-100 bg-gradient-to-r from-violet-50 via-white to-violet-50 px-5 py-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-zinc-900 md:text-3xl">{copy.title}</h1>
          <p className="mt-2 text-sm text-zinc-600">{copy.subtitle}</p>
          <p className="mt-3 inline-flex rounded-full border border-violet-200 bg-white px-3 py-1 text-xs font-medium text-violet-700">
            {t("common.brand")}
          </p>
        </div>
        <AdminNav />
      </section>

      <div className="animate-fade-up space-y-6">
        {children}
      </div>
    </div>
  );
}
