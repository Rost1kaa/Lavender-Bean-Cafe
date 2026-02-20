import {ensureProfileForUser, requireUser} from "@/lib/auth";
import {AccountNavigation} from "@/components/account/account-navigation";

export const dynamic = "force-dynamic";

export default async function AccountLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const user = await requireUser(locale);
  const profile = await ensureProfileForUser(user);
  const normalizedLocale = locale === "en" ? "en" : "ka";

  const copy =
    normalizedLocale === "en"
      ? {
          title: "My account",
          subtitle: "Track orders, view status updates, and keep your profile up to date.",
        }
      : {
          title: "ჩემი ანგარიში",
          subtitle: "აქ ნახავ შეკვეთების სტატუსს და პროფილის მართვის ყველა დეტალს.",
        };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 md:px-6">
      <section className="rounded-3xl border border-violet-100 bg-gradient-to-r from-violet-100/60 via-white to-violet-50/70 px-5 py-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-zinc-900 md:text-3xl">{copy.title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600">{copy.subtitle}</p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        <AccountNavigation locale={normalizedLocale} fullName={profile.fullName} />
        <div className="space-y-6">{children}</div>
      </div>
    </div>
  );
}
