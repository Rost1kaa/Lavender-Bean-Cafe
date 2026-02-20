"use client";

import {LayoutDashboard, ShoppingBag, UserRound} from "lucide-react";
import {Link, usePathname} from "@/i18n/navigation";
import {cn} from "@/lib/utils";
import {LogoutButton} from "@/components/layout/logout-button";

type AccountDashboardLocale = "ka" | "en";

const navItems = [
  {
    href: "/account",
    key: "dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/account/orders",
    key: "orders",
    icon: ShoppingBag,
  },
  {
    href: "/account/profile",
    key: "profile",
    icon: UserRound,
  },
] as const;

function getCopy(locale: AccountDashboardLocale) {
  if (locale === "en") {
    return {
      dashboard: "Dashboard",
      orders: "Orders",
      profile: "Profile",
      subtitle: "Manage orders and profile details",
      navLabel: "Account navigation",
    };
  }

  return {
    dashboard: "დაშბორდი",
    orders: "შეკვეთები",
    profile: "პროფილი",
    subtitle: "მართე შეკვეთები და პროფილის დეტალები",
    navLabel: "ანგარიშის ნავიგაცია",
  };
}

function isActivePath(currentPath: string, href: string) {
  if (href === "/account") {
    return currentPath === "/account" || currentPath.startsWith("/account/dashboard");
  }

  return currentPath === href || currentPath.startsWith(`${href}/`);
}

export function AccountNavigation({
  locale,
  fullName,
}: {
  locale: AccountDashboardLocale;
  fullName: string;
}) {
  const pathname = usePathname();
  const copy = getCopy(locale);

  return (
    <>
      <nav
        aria-label={copy.navLabel}
        className="lg:hidden rounded-2xl border border-violet-100 bg-white p-2 shadow-sm"
      >
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {navItems.map((item) => {
            const isActive = isActivePath(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "border-violet-300 bg-violet-100 text-violet-700"
                    : "border-violet-100 text-zinc-600 hover:bg-violet-50 hover:text-violet-700",
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{copy[item.key]}</span>
              </Link>
            );
          })}
        </div>
        <div className="mt-2 rounded-xl border border-violet-100 bg-violet-50/40 p-1">
          <LogoutButton variant="outline" className="w-full justify-center rounded-lg" />
        </div>
      </nav>

      <aside className="hidden lg:block">
        <div className="sticky top-24 space-y-4 rounded-3xl border border-violet-100 bg-white p-4 shadow-sm">
          <div className="rounded-2xl bg-gradient-to-r from-violet-100/60 to-violet-50/60 p-4">
            <p className="text-base font-semibold text-zinc-900">{fullName}</p>
            <p className="mt-1 text-xs text-zinc-600">{copy.subtitle}</p>
          </div>

          <nav aria-label={copy.navLabel}>
            <ul className="space-y-1.5">
              {navItems.map((item) => {
                const isActive = isActivePath(pathname, item.href);
                const Icon = item.icon;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "inline-flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors",
                        isActive
                          ? "border-violet-300 bg-violet-100 text-violet-700 shadow-sm"
                          : "border-violet-100 text-zinc-600 hover:bg-violet-50 hover:text-violet-700",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{copy[item.key]}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="border-t border-violet-100 pt-3">
            <LogoutButton
              variant="outline"
              className="w-full justify-center rounded-xl border-violet-200 bg-white hover:bg-violet-50"
            />
          </div>
        </div>
      </aside>
    </>
  );
}
