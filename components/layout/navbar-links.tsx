"use client";

import {useTranslations} from "next-intl";
import {Link, usePathname} from "@/i18n/navigation";
import {cn} from "@/lib/utils";

const navItems = [
  {href: "/", key: "home"},
  {href: "/menu", key: "menu"},
  {href: "/contact", key: "contact"},
] as const;

type NavbarLinksProps = {
  orientation?: "horizontal" | "vertical";
  onNavigate?: () => void;
};

function isActivePath(currentPath: string, href: string) {
  if (href === "/") {
    return currentPath === "/";
  }

  return currentPath === href || currentPath.startsWith(`${href}/`);
}

export function NavbarLinks({orientation = "horizontal", onNavigate}: NavbarLinksProps) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const isVertical = orientation === "vertical";

  return (
    <ul className={cn("flex items-center gap-2", isVertical && "w-full flex-col items-stretch")}>
      {navItems.map((item) => {
        const active = isActivePath(pathname, item.href);

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={cn(
                "inline-flex items-center justify-center rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                isVertical && "w-full justify-start border border-violet-100",
                active
                  ? "bg-violet-100 text-violet-700 shadow-sm"
                  : "text-zinc-600 hover:bg-violet-50 hover:text-violet-700",
              )}
            >
              {t(item.key)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
