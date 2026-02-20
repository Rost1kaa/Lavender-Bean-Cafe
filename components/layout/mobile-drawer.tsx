"use client";

import {ShieldCheck, UserRound, X, Menu as MenuIcon} from "lucide-react";
import {useEffect, useId, useRef, useState} from "react";
import {useTranslations} from "next-intl";
import {Link} from "@/i18n/navigation";
import {cn} from "@/lib/utils";
import {NavbarLinks} from "@/components/layout/navbar-links";
import {LanguageSwitcher} from "@/components/layout/language-switcher";
import {LogoutButton} from "@/components/layout/logout-button";
import {CartDrawer} from "@/components/cart/cart-drawer";
import {Button} from "@/components/ui/button";

type MobileDrawerProps = {
  isAuthenticated: boolean;
  isAdmin: boolean;
};

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

export function MobileDrawer({isAuthenticated, isAdmin}: MobileDrawerProps) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const drawerId = useId();
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousActive = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusCloseButton = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) {
        return;
      }

      const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (element) => !element.hasAttribute("disabled") && element.tabIndex !== -1 && element.offsetParent !== null,
      );

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !panelRef.current.contains(active)) {
          event.preventDefault();
          last.focus();
        }
        return;
      }

      if (!active || active === last || !panelRef.current.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusCloseButton);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousActive?.focus();
    };
  }, [open]);

  return (
    <>
      <Button
        variant="outline"
        size="icon"
        type="button"
        aria-label={t("common.menu")}
        aria-expanded={open}
        aria-controls={drawerId}
        onClick={() => setOpen(true)}
      >
        <MenuIcon className="h-5 w-5" />
      </Button>

      <div
        className={cn(
          "fixed inset-0 z-50 transition-opacity lg:hidden",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!open}
      >
        <div
          className={cn(
            "absolute inset-0 bg-zinc-900/35 transition-opacity duration-300",
            open ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setOpen(false)}
        />

        <aside
          ref={panelRef}
          id={drawerId}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          className={cn(
            "absolute right-0 top-0 h-full w-[80%] max-w-[400px] bg-white shadow-2xl transition-transform duration-300 ease-out",
            "flex flex-col border-l border-violet-100",
            open ? "translate-x-0" : "translate-x-full",
          )}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-violet-100 px-4 py-4">
            <div>
              <h2 id={titleId} className="text-base font-semibold text-zinc-900">
                {t("common.menu")}
              </h2>
              <p id={descriptionId} className="text-xs text-zinc-500">
                {t("common.brand")}
              </p>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              aria-label={t("common.cancel")}
              onClick={() => setOpen(false)}
              className="rounded-xl border border-violet-200 p-2 text-zinc-600 transition hover:bg-violet-50 hover:text-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
            <NavbarLinks orientation="vertical" onNavigate={() => setOpen(false)} />

            <div className="rounded-2xl border border-violet-100 bg-violet-50/40 p-3">
              <p className="mb-2 text-xs font-medium text-zinc-500">{t("common.account")}</p>
              <div className="flex items-center gap-2">
                <LanguageSwitcher />
                <CartDrawer />
              </div>
            </div>

            {isAuthenticated ? (
              <div className="space-y-2">
                <Button asChild variant="outline" className="w-full justify-start rounded-xl" onClick={() => setOpen(false)}>
                  <Link href="/account">
                    <UserRound className="mr-2 h-4 w-4" />
                    {t("common.account")}
                  </Link>
                </Button>
                {isAdmin ? (
                  <Button asChild variant="outline" className="w-full justify-start rounded-xl" onClick={() => setOpen(false)}>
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
        </aside>
      </div>
    </>
  );
}
