"use client";

import {LayoutDashboard, Layers, MessageSquare, Package, ShoppingBag} from "lucide-react";
import {usePathname} from "next/navigation";
import {useTranslations} from "next-intl";
import {Link} from "@/i18n/navigation";
import {cn} from "@/lib/utils";

const navItems = [
  {href: "/admin/dashboard", icon: LayoutDashboard, key: "dashboard"},
  {href: "/admin/categories", icon: Layers, key: "categories"},
  {href: "/admin/products", icon: Package, key: "products"},
  {href: "/admin/orders", icon: ShoppingBag, key: "orders"},
  {href: "/admin/messages", icon: MessageSquare, key: "messages"},
] as const;

export function AdminNav() {
  const pathname = usePathname();
  const t = useTranslations("admin");

  return (
    <nav aria-label="Admin navigation" className="rounded-2xl border border-violet-100 bg-white p-2 shadow-sm">
      <ul className="flex flex-wrap items-center gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.endsWith(item.href);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "border-violet-300 bg-violet-100 text-violet-700"
                    : "border-transparent text-zinc-600 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700",
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon className="h-4 w-4" />
                {t(item.key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
