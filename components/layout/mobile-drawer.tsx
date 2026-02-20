"use client";

import {Menu as MenuIcon, ShieldCheck, ShoppingBag, UserRound, X} from "lucide-react";
import {useState} from "react";
import {useTranslations} from "next-intl";
import {Link} from "@/i18n/navigation";
import {cn} from "@/lib/utils";
import {useCart} from "@/components/cart/cart-provider";
import {NavbarLinks} from "@/components/layout/navbar-links";
import {LanguageSwitcher} from "@/components/layout/language-switcher";
import {LogoutButton} from "@/components/layout/logout-button";
import {Button} from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type MobileDrawerProps = {
  isAuthenticated: boolean;
  isAdmin: boolean;
};

export function MobileDrawer({isAuthenticated, isAdmin}: MobileDrawerProps) {
  const t = useTranslations();
  const {itemCount} = useCart();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" type="button" aria-label={t("common.menu")}>
          <MenuIcon className="h-5 w-5" />
        </Button>
      </SheetTrigger>

      <SheetContent
        side="right"
        showClose={false}
        className={cn(
          "w-[80%] max-w-[400px] border-l border-violet-100 p-0 shadow-2xl",
          "data-[state=closed]:translate-x-full data-[state=open]:translate-x-0",
        )}
      >
        <SheetHeader className="flex-row items-center justify-between space-y-0 border-b border-violet-100 px-4 py-4">
          <div className="space-y-1 text-left">
            <SheetTitle className="text-base">{t("common.menu")}</SheetTitle>
            <SheetDescription className="text-xs">{t("common.brand")}</SheetDescription>
          </div>
          <SheetClose asChild>
            <button
              type="button"
              aria-label={t("common.cancel")}
              className="rounded-xl border border-violet-200 p-2 text-zinc-600 transition hover:bg-violet-50 hover:text-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-300"
            >
              <X className="h-4 w-4" />
            </button>
          </SheetClose>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
          <NavbarLinks orientation="vertical" onNavigate={() => setOpen(false)} />

          <div className="rounded-2xl border border-violet-100 bg-violet-50/40 p-3">
            <p className="mb-2 text-xs font-medium text-zinc-500">{t("common.account")}</p>
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <Button
                asChild
                variant="outline"
                size="icon"
                className="relative rounded-xl"
                onClick={() => setOpen(false)}
                aria-label={t("cart.title")}
              >
                <Link href="/checkout">
                  <ShoppingBag className="h-4 w-4" />
                  {itemCount > 0 ? (
                    <span className="absolute -right-2 -top-2 rounded-full bg-violet-600 px-1.5 py-0.5 text-[10px] text-white">
                      {itemCount}
                    </span>
                  ) : null}
                </Link>
              </Button>
            </div>
          </div>

          {isAuthenticated ? (
            <div className="space-y-2">
              <Button
                asChild
                variant="outline"
                className="w-full justify-start rounded-xl"
                onClick={() => setOpen(false)}
              >
                <Link href="/account">
                  <UserRound className="mr-2 h-4 w-4" />
                  {t("common.account")}
                </Link>
              </Button>
              {isAdmin ? (
                <Button
                  asChild
                  variant="outline"
                  className="w-full justify-start rounded-xl"
                  onClick={() => setOpen(false)}
                >
                  <Link href="/admin/dashboard">
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    {t("common.admin")}
                  </Link>
                </Button>
              ) : null}
              <div className="rounded-xl border border-violet-100 bg-white p-1">
                <LogoutButton />
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <Button asChild variant="outline" className="w-full rounded-xl" onClick={() => setOpen(false)}>
                <Link href="/auth/login">{t("common.login")}</Link>
              </Button>
              <Button asChild className="w-full rounded-xl" onClick={() => setOpen(false)}>
                <Link href="/auth/register">{t("common.register")}</Link>
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
