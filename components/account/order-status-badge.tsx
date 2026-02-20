import {Badge} from "@/components/ui/badge";
import type {AccountOrderStatus} from "@/lib/account/queries";
import {cn} from "@/lib/utils";

export type AccountDashboardLocale = "ka" | "en";

const statusStyles: Record<AccountOrderStatus, string> = {
  pending: "border-zinc-200 bg-zinc-100 text-zinc-700",
  paid: "border-emerald-200 bg-emerald-50 text-emerald-700",
  preparing: "border-amber-200 bg-amber-50 text-amber-700",
  delivered: "border-violet-200 bg-violet-100 text-violet-700",
  cancelled: "border-rose-200 bg-rose-50 text-rose-700",
};

const statusLabels = {
  ka: {
    pending: "მოლოდინში",
    paid: "გადახდილი",
    preparing: "მზადდება",
    delivered: "მიტანილია",
    cancelled: "გაუქმებულია",
  },
  en: {
    pending: "Pending",
    paid: "Paid",
    preparing: "Processing",
    delivered: "Delivered",
    cancelled: "Cancelled",
  },
} as const;

export function getOrderStatusLabel(status: AccountOrderStatus, locale: AccountDashboardLocale) {
  return statusLabels[locale][status];
}

export function OrderStatusBadge({
  status,
  locale,
  className,
}: {
  status: AccountOrderStatus;
  locale: AccountDashboardLocale;
  className?: string;
}) {
  return (
    <Badge className={cn("border text-xs font-semibold", statusStyles[status], className)}>
      {getOrderStatusLabel(status, locale)}
    </Badge>
  );
}

