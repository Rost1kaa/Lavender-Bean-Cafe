import {CalendarClock, Heart, ReceiptText, WalletCards} from "lucide-react";
import type {AccountDashboardMetrics} from "@/lib/account/queries";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Skeleton} from "@/components/ui/skeleton";
import {getOrderStatusLabel, type AccountDashboardLocale} from "@/components/account/order-status-badge";
import {formatPrice} from "@/lib/utils";

function getCopy(locale: AccountDashboardLocale) {
  if (locale === "en") {
    return {
      totalOrders: "Total orders",
      totalSpend: "Total spend",
      lastOrder: "Last order status",
      favoriteCategory: "Favorite category",
      lastOrderDate: "Last order date",
      noData: "No data yet",
      loyaltyHint: "Loyalty points",
    };
  }

  return {
    totalOrders: "სულ შეკვეთები",
    totalSpend: "სულ დახარჯული",
    lastOrder: "ბოლო შეკვეთის სტატუსი",
    favoriteCategory: "საყვარელი კატეგორია",
    lastOrderDate: "ბოლო შეკვეთა",
    noData: "ჯერ არ გვაქვს მონაცემი",
    loyaltyHint: "ლოიალობის ქულები",
  };
}

export function StatsCards({
  metrics,
  locale,
}: {
  metrics: AccountDashboardMetrics;
  locale: AccountDashboardLocale;
}) {
  const copy = getCopy(locale);
  const lastOrderDate = metrics.lastOrderDate
    ? new Intl.DateTimeFormat(locale, {dateStyle: "medium"}).format(new Date(metrics.lastOrderDate))
    : null;
  const favoriteCategory =
    locale === "en" ? metrics.favoriteCategory_en : metrics.favoriteCategory_ka;
  const lastOrderStatus = metrics.lastOrderStatus
    ? getOrderStatusLabel(metrics.lastOrderStatus, locale)
    : copy.noData;

  const cards = [
    {
      id: "orders",
      title: copy.totalOrders,
      value: metrics.totalOrders.toLocaleString(locale),
      description:
        metrics.loyaltyPoints !== null
          ? `${copy.loyaltyHint}: ${metrics.loyaltyPoints.toLocaleString(locale)}`
          : copy.noData,
      icon: ReceiptText,
      iconClass: "bg-violet-100 text-violet-700",
      valueClass: "text-violet-700",
    },
    {
      id: "spend",
      title: copy.totalSpend,
      value: formatPrice(metrics.totalSpend, locale),
      description: copy.totalSpend,
      icon: WalletCards,
      iconClass: "bg-indigo-100 text-indigo-700",
      valueClass: "text-indigo-700",
    },
    {
      id: "status",
      title: copy.lastOrder,
      value: lastOrderStatus,
      description: lastOrderDate ? `${copy.lastOrderDate}: ${lastOrderDate}` : copy.noData,
      icon: CalendarClock,
      iconClass: "bg-amber-100 text-amber-700",
      valueClass: "text-amber-700",
    },
    {
      id: "favorite",
      title: copy.favoriteCategory,
      value: favoriteCategory ?? copy.noData,
      description: copy.favoriteCategory,
      icon: Heart,
      iconClass: "bg-fuchsia-100 text-fuchsia-700",
      valueClass: "text-fuchsia-700",
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Card
          key={card.id}
          className="overflow-hidden border-violet-100 bg-white/95 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-zinc-600">{card.title}</CardTitle>
            <span className={`rounded-xl p-2 ${card.iconClass}`}>
              <card.icon className="h-4 w-4" />
            </span>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className={`line-clamp-1 text-2xl font-semibold ${card.valueClass}`}>{card.value}</p>
            <p className="text-xs text-zinc-500">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

export function StatsCardsSkeleton() {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({length: 4}).map((_, index) => (
        <Card key={`stats-skeleton-${index}`} className="border-violet-100">
          <CardHeader className="space-y-2 pb-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-6 w-20" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-3 w-32" />
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

