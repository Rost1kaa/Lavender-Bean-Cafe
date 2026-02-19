"use client";

import {useLocale} from "next-intl";
import {usePathname, useRouter} from "@/i18n/navigation";
import {Button} from "@/components/ui/button";

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const locales = [
    {code: "ka" as const, label: "KA", flag: String.fromCodePoint(0x1f1ec, 0x1f1ea)},
    {code: "en" as const, label: "EN", flag: String.fromCodePoint(0x1f1ec, 0x1f1e7)},
  ];

  function switchLocale(nextLocale: "ka" | "en") {
    router.replace(pathname, {locale: nextLocale});
  }

  return (
    <div className="flex items-center gap-1 rounded-full border border-violet-200 bg-white/80 p-1 shadow-sm">
      {locales.map((option) => (
        <Button
          key={option.code}
          variant={locale === option.code ? "secondary" : "ghost"}
          size="sm"
          className="h-8 w-8 rounded-full p-0"
          aria-label={`Switch language to ${option.label}`}
          onClick={() => switchLocale(option.code)}
        >
          <span className="text-base leading-none">{option.flag}</span>
        </Button>
      ))}
    </div>
  );
}
