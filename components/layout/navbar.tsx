import {ShieldCheck, UserRound} from "lucide-react";
import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {getCurrentProfile} from "@/lib/auth";
import {CartDialog} from "@/components/cart/cart-dialog";
import {Button} from "@/components/ui/button";
import {LanguageSwitcher} from "@/components/layout/language-switcher";
import {LogoutButton} from "@/components/layout/logout-button";

export async function Navbar() {
  const t = await getTranslations();
  const session = await getCurrentProfile();

  return (
    <header className="sticky top-0 z-40 border-b border-violet-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold text-violet-700">
          {t("common.brand")}
        </Link>

        <nav className="flex items-center gap-1 md:gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link href="/">{t("nav.home")}</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/menu">{t("nav.menu")}</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/contact">{t("nav.contact")}</Link>
          </Button>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <CartDialog />

          {session?.user ? (
            <>
              <Button asChild variant="outline" size="icon" aria-label={t("common.account")}>
                <Link href="/account/profile" title={t("common.account")}>
                  <UserRound className="h-4 w-4" />
                </Link>
              </Button>
              {session.profile?.role === "admin" ? (
                <Button asChild variant="outline" size="icon" aria-label={t("common.admin")}>
                  <Link href="/admin/dashboard" title={t("common.admin")}>
                    <ShieldCheck className="h-4 w-4" />
                  </Link>
                </Button>
              ) : null}
              <LogoutButton />
            </>
          ) : (
            <>
              <Button asChild variant="outline" size="sm">
                <Link href="/auth/login">{t("common.login")}</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/auth/register">{t("common.register")}</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
