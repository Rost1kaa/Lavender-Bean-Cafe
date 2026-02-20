"use client";

import Image from "next/image";
import {CreditCard, FileText, MapPin, Phone, ShoppingBag} from "lucide-react";
import type {AccountOrderView} from "@/lib/account/queries";
import {formatPrice} from "@/lib/utils";
import {OrderStatusBadge, type AccountDashboardLocale} from "@/components/account/order-status-badge";
import {Button} from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

function getCopy(locale: AccountDashboardLocale) {
  if (locale === "en") {
    return {
      title: "Order details",
      subtitle: "Review order items and payment summary.",
      items: "Items",
      delivery: "Delivery details",
      payment: "Payment",
      phone: "Phone",
      notes: "Notes",
      paymentMethod: "Payment method",
      orderDate: "Order date",
      total: "Total",
      invoice: "Download invoice",
      stripePayment: "Stripe card payment",
      cardPayment: "Card payment",
      noNotes: "No additional notes",
      noPhone: "No phone number",
    };
  }

  return {
    title: "შეკვეთის დეტალები",
    subtitle: "ნახე შეკვეთილი პროდუქტები და გადახდის შეჯამება.",
    items: "პროდუქტები",
    delivery: "მიტანის ინფორმაცია",
    payment: "გადახდა",
    phone: "ტელეფონი",
    notes: "შენიშვნა",
    paymentMethod: "გადახდის მეთოდი",
    orderDate: "შეკვეთის თარიღი",
    total: "სულ",
    invoice: "ინვოისის გადმოწერა",
    stripePayment: "Stripe ბარათით გადახდა",
    cardPayment: "ბარათით გადახდა",
    noNotes: "დამატებითი შენიშვნა არ არის",
    noPhone: "ტელეფონი მითითებული არ არის",
  };
}

export function OrderDetailsDrawer({
  order,
  open,
  onOpenChange,
  locale,
}: {
  order: AccountOrderView | null;
  open: boolean;
  onOpenChange: (value: boolean) => void;
  locale: AccountDashboardLocale;
}) {
  const copy = getCopy(locale);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full max-w-[420px] overflow-y-auto border-violet-100 bg-white p-0">
        {order ? (
          <>
            <SheetHeader className="space-y-2 border-b border-violet-100 bg-violet-50/40 px-5 py-5">
              <div className="flex items-center justify-between gap-2">
                <SheetTitle className="text-xl text-zinc-900">
                  {copy.title} #{order.shortId}
                </SheetTitle>
                <OrderStatusBadge status={order.status} locale={locale} />
              </div>
              <SheetDescription className="text-zinc-600">{copy.subtitle}</SheetDescription>
            </SheetHeader>

            <div className="space-y-6 px-5 py-5">
              <section className="space-y-3">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                  {copy.items}
                </h3>
                <div className="space-y-3">
                  {order.items.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-violet-100 bg-white p-3 shadow-sm"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative h-14 w-14 overflow-hidden rounded-xl border border-violet-100 bg-violet-50">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={locale === "en" ? item.title_en : item.title_ka}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-violet-500">
                              <ShoppingBag className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-sm font-semibold text-zinc-900">
                            {locale === "en" ? item.title_en : item.title_ka}
                          </p>
                          <p className="mt-1 text-xs text-zinc-500">
                            x{item.quantity} · {formatPrice(item.price, locale)}
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-violet-700">
                          {formatPrice(item.price * item.quantity, locale)}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-violet-100 bg-violet-50/30 p-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                  {copy.delivery}
                </h3>
                <div className="mt-3 space-y-2 text-sm text-zinc-700">
                  <p className="flex items-start gap-2">
                    <Phone className="mt-0.5 h-4 w-4 text-violet-500" />
                    <span>
                      <span className="font-medium">{copy.phone}:</span>{" "}
                      {order.phone?.trim() ? order.phone : copy.noPhone}
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 text-violet-500" />
                    <span>
                      <span className="font-medium">{copy.notes}:</span>{" "}
                      {order.deliveryNotes?.trim() ? order.deliveryNotes : copy.noNotes}
                    </span>
                  </p>
                </div>
              </section>

              <section className="rounded-2xl border border-violet-100 bg-white p-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                  {copy.payment}
                </h3>
                <div className="mt-3 space-y-2 text-sm text-zinc-700">
                  <p className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-violet-500" />
                    <span>
                      <span className="font-medium">{copy.paymentMethod}:</span>{" "}
                      {order.stripeSessionId ? copy.stripePayment : copy.cardPayment}
                    </span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span>{copy.orderDate}</span>
                    <span className="font-medium">
                      {new Intl.DateTimeFormat(locale, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(order.createdAt))}
                    </span>
                  </p>
                  <p className="flex items-center justify-between border-t border-violet-100 pt-2 text-base">
                    <span className="font-semibold text-zinc-900">{copy.total}</span>
                    <span className="font-semibold text-violet-700">
                      {formatPrice(order.totalAmount, locale)}
                    </span>
                  </p>
                </div>
              </section>

              {order.invoiceUrl ? (
                <Button asChild variant="outline" className="w-full rounded-xl">
                  <a
                    href={order.invoiceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2"
                  >
                    <FileText className="h-4 w-4" />
                    {copy.invoice}
                  </a>
                </Button>
              ) : null}
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

