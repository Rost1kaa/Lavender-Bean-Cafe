"use client";

import {useState, type ReactNode} from "react";
import {ChevronDown} from "lucide-react";
import {cn} from "@/lib/utils";

export type AccordionItem = {
  id: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
};

type AccordionProps = {
  items: AccordionItem[];
  defaultValue?: string | null;
  className?: string;
};

export function Accordion({items, defaultValue = null, className}: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultValue);

  return (
    <div className={cn("space-y-2", className)}>
      {items.map((item) => {
        const isOpen = openId === item.id;

        return (
          <div key={item.id} className="rounded-2xl border border-violet-100 bg-white">
            <button
              type="button"
              disabled={item.disabled}
              aria-expanded={isOpen}
              onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
              className={cn(
                "flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-zinc-900 transition",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300",
                item.disabled ? "cursor-not-allowed opacity-60" : "hover:bg-violet-50/60",
              )}
            >
              <span>{item.title}</span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-violet-700 transition-transform duration-300",
                  isOpen ? "rotate-180" : "rotate-0",
                )}
                aria-hidden="true"
              />
            </button>

            <div
              className={cn(
                "grid overflow-hidden px-4 transition-all duration-300 ease-out",
                isOpen ? "grid-rows-[1fr] pb-4 opacity-100" : "grid-rows-[0fr] pb-0 opacity-0",
              )}
            >
              <div className="min-h-0">{item.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
