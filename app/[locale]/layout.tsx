import {notFound} from "next/navigation";
import {hasLocale, NextIntlClientProvider} from "next-intl";
import {getMessages, setRequestLocale} from "next-intl/server";
import {routing} from "@/i18n/routing";
import {Navbar} from "@/components/layout/navbar";
import {Footer} from "@/components/layout/footer";
import {AppProviders} from "@/components/shared/providers";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const localeFontClass = locale === "en" ? "font-en" : "font-sans";

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <AppProviders>
        <div lang={locale} className={localeFontClass}>
          <div className="flex min-h-screen flex-col bg-gradient-to-b from-violet-50/20 via-white to-white">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </div>
      </AppProviders>
    </NextIntlClientProvider>
  );
}
