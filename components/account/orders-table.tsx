"use client";

import {useMemo, useState} from "react";
import {Search, SlidersHorizontal} from "lucide-react";
import type {AccountOrderStatus, AccountOrderView} from "@/lib/account/queries";
import {Link} from "@/i18n/navigation";
import {formatPrice} from "@/lib/utils";
import {OrderDetailsDrawer} from "@/components/account/order-details-drawer";
import {
  OrderStatusBadge,
  getOrderStatusLabel,
  type AccountDashboardLocale,
} from "@/components/account/order-status-badge";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type DateRangeValue = "all" | "7" | "30" | "90";

function getCopy(locale: AccountDashboardLocale) {
  if (locale === "en") {
    return {
      searchPlaceholder: "Search by order ID or item name",
      status: "Status",
      dateRange: "Date range",
      minPrice: "Min ₾",
      maxPrice: "Max ₾",
      all: "All",
      last7: "Last 7 days",
      last30: "Last 30 days",
      last90: "Last 90 days",
      clearFilters: "Reset filters",
      id: "Order ID",
      date: "Date",
      itemsCount: "Items",
      total: "Total ₾",
      actions: "Actions",
      details: "Details",
      noOrdersTitle: "You do not have any orders yet",
      noOrdersDescription: "Once you place an order, it will appear here.",
      goToMenu: "Go to menu",
      noFilteredResults: "No orders found with current filters.",
      results: "Results",
    };
  }

  return {
    searchPlaceholder: "ძიება შეკვეთის ID-ით ან პროდუქტის სახელით",
    status: "სტატუსი",
    dateRange: "პერიოდი",
    minPrice: "მინ ₾",
    maxPrice: "მაქს ₾",
    all: "ყველა",
    last7: "ბოლო 7 დღე",
    last30: "ბოლო 30 დღე",
    last90: "ბოლო 90 დღე",
    clearFilters: "ფილტრების გასუფთავება",
    id: "შეკვეთის ID",
    date: "თარიღი",
    itemsCount: "რაოდენობა",
    total: "ჯამი ₾",
    actions: "ქმედებები",
    details: "დეტალები",
    noOrdersTitle: "შენ ჯერ შეკვეთა არ გაქვს",
    noOrdersDescription: "შეკვეთის განთავსების შემდეგ ინფორმაცია აქ გამოჩნდება.",
    goToMenu: "მენიუში დაბრუნება",
    noFilteredResults: "ამ ფილტრებით შეკვეთები ვერ მოიძებნა.",
    results: "შედეგი",
  };
}

function getDateRangeTimestamp(range: DateRangeValue) {
  if (range === "all") {
    return null;
  }

  const days = Number(range);
  return Date.now() - days * 24 * 60 * 60 * 1000;
}

const statusOrder: AccountOrderStatus[] = [
  "pending",
  "paid",
  "preparing",
  "delivered",
  "cancelled",
];

export function OrdersTable({
  orders,
  locale,
}: {
  orders: AccountOrderView[];
  locale: AccountDashboardLocale;
}) {
  const copy = getCopy(locale);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | AccountOrderStatus>("all");
  const [dateRange, setDateRange] = useState<DateRangeValue>("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    const minValue = Number(minPrice);
    const maxValue = Number(maxPrice);
    const hasMin = minPrice.trim().length > 0 && Number.isFinite(minValue);
    const hasMax = maxPrice.trim().length > 0 && Number.isFinite(maxValue);
    const minDate = getDateRangeTimestamp(dateRange);

    return orders.filter((order) => {
      if (status !== "all" && order.status !== status) {
        return false;
      }

      if (minDate !== null && new Date(order.createdAt).getTime() < minDate) {
        return false;
      }

      if (hasMin && order.totalAmount < minValue) {
        return false;
      }

      if (hasMax && order.totalAmount > maxValue) {
        return false;
      }

      if (!query) {
        return true;
      }

      const matchesOrderId =
        order.id.toLowerCase().includes(query) || order.shortId.toLowerCase().includes(query);
      if (matchesOrderId) {
        return true;
      }

      return order.items.some((item) =>
        [item.title_ka, item.title_en].some((value) => value.toLowerCase().includes(query)),
      );
    });
  }, [dateRange, maxPrice, minPrice, orders, search, status]);

  const selectedOrder = selectedOrderId
    ? orders.find((order) => order.id === selectedOrderId) ?? null
    : null;

  const hasFilters =
    search.trim().length > 0 ||
    status !== "all" ||
    dateRange !== "all" ||
    minPrice.trim().length > 0 ||
    maxPrice.trim().length > 0;

  if (orders.length === 0) {
    return (
      <section className="rounded-3xl border border-dashed border-violet-200 bg-violet-50/40 p-10 text-center">
        <h3 className="text-xl font-semibold text-zinc-900">{copy.noOrdersTitle}</h3>
        <p className="mt-2 text-sm text-zinc-600">{copy.noOrdersDescription}</p>
        <Button asChild className="mt-5 rounded-xl">
          <Link href="/menu">{copy.goToMenu}</Link>
        </Button>
      </section>
    );
  }

  return (
    <>
      <section className="rounded-3xl border border-violet-100 bg-white p-4 shadow-sm md:p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <label className="relative block xl:col-span-2">
            <span className="sr-only">{copy.searchPlaceholder}</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={copy.searchPlaceholder}
              className="rounded-xl pl-9"
            />
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              {copy.status}
            </span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as "all" | AccountOrderStatus)}
              className="h-10 w-full rounded-xl border border-violet-200 bg-white px-3 text-sm text-zinc-900 shadow-sm outline-none transition focus:ring-2 focus:ring-violet-300"
            >
              <option value="all">{copy.all}</option>
              {statusOrder.map((value) => (
                <option key={value} value={value}>
                  {getOrderStatusLabel(value, locale)}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              {copy.dateRange}
            </span>
            <select
              value={dateRange}
              onChange={(event) => setDateRange(event.target.value as DateRangeValue)}
              className="h-10 w-full rounded-xl border border-violet-200 bg-white px-3 text-sm text-zinc-900 shadow-sm outline-none transition focus:ring-2 focus:ring-violet-300"
            >
              <option value="all">{copy.all}</option>
              <option value="7">{copy.last7}</option>
              <option value="30">{copy.last30}</option>
              <option value="90">{copy.last90}</option>
            </select>
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                {copy.minPrice}
              </span>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                className="rounded-xl"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                {copy.maxPrice}
              </span>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                className="rounded-xl"
              />
            </label>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-violet-100 pt-3">
          <p className="inline-flex items-center gap-2 text-sm text-zinc-600">
            <SlidersHorizontal className="h-4 w-4 text-violet-500" />
            {copy.results}:{" "}
            <span className="font-semibold text-zinc-900">
              {filteredOrders.length}/{orders.length}
            </span>
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setSearch("");
              setStatus("all");
              setDateRange("all");
              setMinPrice("");
              setMaxPrice("");
            }}
            disabled={!hasFilters}
            className="rounded-xl"
          >
            {copy.clearFilters}
          </Button>
        </div>
      </section>

      {filteredOrders.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-violet-200 bg-violet-50/30 p-10 text-center">
          <h3 className="text-lg font-semibold text-zinc-900">{copy.noFilteredResults}</h3>
          <p className="mt-2 text-sm text-zinc-600">{copy.clearFilters}</p>
        </section>
      ) : (
        <section className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="bg-violet-50/60 hover:bg-violet-50/60">
                <TableHead>{copy.id}</TableHead>
                <TableHead>{copy.date}</TableHead>
                <TableHead>{copy.itemsCount}</TableHead>
                <TableHead>{copy.total}</TableHead>
                <TableHead>{copy.status}</TableHead>
                <TableHead>{copy.actions}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order, index) => (
                <TableRow
                  key={order.id}
                  className={index % 2 === 1 ? "bg-violet-50/20 hover:bg-violet-50/40" : undefined}
                >
                  <TableCell className="font-mono text-xs font-semibold text-zinc-700">
                    #{order.shortId}
                  </TableCell>
                  <TableCell className="text-sm text-zinc-600">
                    {new Intl.DateTimeFormat(locale, {dateStyle: "medium"}).format(
                      new Date(order.createdAt),
                    )}
                  </TableCell>
                  <TableCell className="font-medium text-zinc-700">{order.itemsCount}</TableCell>
                  <TableCell className="font-semibold text-violet-700">
                    {formatPrice(order.totalAmount, locale)}
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} locale={locale} />
                  </TableCell>
                  <TableCell>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="rounded-xl"
                      onClick={() => setSelectedOrderId(order.id)}
                    >
                      {copy.details}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      )}

      <OrderDetailsDrawer
        order={selectedOrder}
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedOrderId(null);
          }
        }}
        locale={locale}
      />
    </>
  );
}

