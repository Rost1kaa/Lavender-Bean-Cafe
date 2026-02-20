import {ShieldCheck, UserRound} from "lucide-react";
import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {getCurrentProfile} from "@/lib/auth";
import {CartDrawer} from "@/components/cart/cart-drawer";
import {NavbarLinks} from "@/components/layout/navbar-links";
import {MobileDrawer} from "@/components/layout/mobile-drawer";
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

        <nav className="hidden lg:block">
          <NavbarLinks />
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <LanguageSwitcher />
          <CartDrawer />

          {session?.user ? (
            <>
              <Button asChild variant="outline" size="icon" aria-label={t("common.account")}>
                <Link href="/account" title={t("common.account")}>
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

        <div className="lg:hidden">
          <MobileDrawer
            isAuthenticated={Boolean(session?.user)}
            isAdmin={session?.profile?.role === "admin"}
          />
        </div>
      </div>
    </header>
  );
}
