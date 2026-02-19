import {Clock3, Coffee, Facebook, Instagram, MapPin, Phone, Youtube} from "lucide-react";
import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";

export async function Footer() {
  const t = await getTranslations();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-violet-100 bg-gradient-to-b from-violet-50/70 via-white to-white">
      <div className="pointer-events-none absolute -top-20 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-violet-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-56 w-56 rounded-full bg-fuchsia-100/60 blur-3xl" />

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-8 pt-10 md:px-6">
        <div className="grid gap-6 rounded-2xl border border-violet-100 bg-white/85 p-6 shadow-[0_12px_40px_-24px_rgba(124,58,237,0.45)] backdrop-blur md:grid-cols-[1.3fr_0.9fr_1fr] md:p-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-sm font-semibold text-violet-700">
              <Coffee className="h-4 w-4" />
              {t("common.brand")}
            </div>
            <p className="max-w-md text-sm leading-relaxed text-zinc-600">{t("home.heroSubtitle")}</p>

            <div className="flex items-center gap-2">
              <a
                href="#"
                aria-label="Instagram"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-violet-200 bg-white text-violet-700 transition hover:-translate-y-0.5 hover:bg-violet-50"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="#"
                aria-label="Facebook"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-violet-200 bg-white text-violet-700 transition hover:-translate-y-0.5 hover:bg-violet-50"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="#"
                aria-label="Youtube"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-violet-200 bg-white text-violet-700 transition hover:-translate-y-0.5 hover:bg-violet-50"
              >
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">{t("home.categories")}</p>
            <div className="space-y-2 text-sm">
              <Link href="/" className="block text-zinc-700 transition hover:text-violet-700">
                {t("nav.home")}
              </Link>
              <Link href="/menu" className="block text-zinc-700 transition hover:text-violet-700">
                {t("nav.menu")}
              </Link>
              <Link href="/contact" className="block text-zinc-700 transition hover:text-violet-700">
                {t("nav.contact")}
              </Link>
              <Link href="/account/profile" className="block text-zinc-700 transition hover:text-violet-700">
                {t("nav.account")}
              </Link>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">{t("contactPage.title")}</p>
            <div className="space-y-2 text-sm text-zinc-600">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 text-violet-600" />
                <span>{t("home.addressValue")}</span>
              </p>
              <p className="flex items-start gap-2">
                <Phone className="mt-0.5 h-4 w-4 text-violet-600" />
                <span>{t("home.phoneValue")}</span>
              </p>
              <p className="flex items-start gap-2">
                <Clock3 className="mt-0.5 h-4 w-4 text-violet-600" />
                <span>{t("home.hoursValue")}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 border-t border-violet-100/80 pt-4 text-xs text-zinc-500 md:flex-row md:items-center md:justify-between">
          <p>
            {t("common.brand")} (c) {year}. {t("footer.rights")}
          </p>
          <p>{t("footer.follow")}</p>
        </div>
      </div>
    </footer>
  );
}
