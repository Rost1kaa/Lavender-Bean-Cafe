"use client";

import Image from "next/image";
import {ShoppingBag, Trash2} from "lucide-react";
import {useLocale, useTranslations} from "next-intl";
import {Link} from "@/i18n/navigation";
import {formatPrice} from "@/lib/utils";
import {useCart} from "@/components/cart/cart-provider";
import {Button} from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function CartDialog() {
  const t = useTranslations();
  const locale = useLocale();
  const {items, total, removeItem, setQuantity} = useCart();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative"
          aria-label={t("cart.title")}
          title={t("cart.title")}
        >
          <ShoppingBag className="h-4 w-4" />
          {items.length > 0 ? (
            <span className="absolute -right-2 -top-2 rounded-full bg-violet-600 px-1.5 py-0.5 text-[10px] text-white">
              {items.length}
            </span>
          ) : null}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("cart.title")}</DialogTitle>
        </DialogHeader>

        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed border-violet-200 p-6 text-center text-zinc-500">
            {t("cart.empty")}
          </p>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.productId} className="flex gap-3 rounded-lg border border-violet-100 p-3">
                <div className="relative h-16 w-16 overflow-hidden rounded-md">
                  <Image
                    src={item.imageUrl}
                    alt={locale === "ka" ? item.title_ka : item.title_en}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="line-clamp-1 font-medium text-zinc-900">
                    {locale === "ka" ? item.title_ka : item.title_en}
                  </p>
                  <p className="text-sm text-zinc-500">{formatPrice(item.price, locale)}</p>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={item.quantity}
                      onChange={(event) => setQuantity(item.productId, Number(event.target.value))}
                      className="h-9 w-16 rounded-md border border-violet-200 px-2 text-sm"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem(item.productId)}
                      aria-label="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}

            <div className="rounded-lg bg-violet-50 p-4">
              <div className="flex items-center justify-between text-sm text-zinc-700">
                <span>{t("cart.subtotal")}</span>
                <span className="font-semibold text-violet-700">{formatPrice(total, locale)}</span>
              </div>
            </div>

            <Button asChild className="w-full">
              <Link href="/checkout">{t("cart.goCheckout")}</Link>
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
