"use client";

import Image from "next/image";
import {useState} from "react";
import {useLocale, useTranslations} from "next-intl";
import {formatPrice} from "@/lib/utils";
import {useCart} from "@/components/cart/cart-provider";
import {Button} from "@/components/ui/button";

export function CheckoutClient() {
  const t = useTranslations();
  const locale = useLocale() as "ka" | "en";
  const {items, total} = useCart();
  const [isLoading, setIsLoading] = useState(false);

  async function handleCheckout() {
    if (items.length === 0) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          locale,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const payload = (await response.json()) as {url?: string; error?: string};
      if (!response.ok || !payload.url) {
        throw new Error(payload.error ?? "Checkout failed");
      }

      window.location.assign(payload.url);
    } finally {
      setIsLoading(false);
    }
  }

  if (items.length === 0) {
    return <p className="rounded-lg border border-dashed border-violet-200 p-10 text-center">{t("cart.empty")}</p>;
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.productId} className="flex items-center gap-4 rounded-lg border border-violet-100 p-3">
          <div className="relative h-20 w-20 overflow-hidden rounded-md">
            <Image
              src={item.imageUrl || "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg"}
              alt={locale === "ka" ? item.title_ka : item.title_en}
              fill
              className="object-cover"
            />
          </div>
          <div className="flex-1">
            <p className="font-medium">{locale === "ka" ? item.title_ka : item.title_en}</p>
            <p className="text-sm text-zinc-500">x{item.quantity}</p>
          </div>
          <p className="font-semibold text-violet-700">{formatPrice(item.price * item.quantity, locale)}</p>
        </div>
      ))}

      <div className="rounded-lg bg-violet-50 p-4">
        <div className="flex items-center justify-between">
          <span>{t("cart.subtotal")}</span>
          <span className="font-semibold text-violet-700">{formatPrice(total, locale)}</span>
        </div>
      </div>

      <Button className="w-full" onClick={handleCheckout} disabled={isLoading}>
        {t("common.checkout")}
      </Button>
    </div>
  );
}
