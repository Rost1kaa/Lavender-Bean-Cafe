"use client";

import {useEffect, useState} from "react";
import Image from "next/image";
import {Minus, Plus, ShoppingBag, Trash2} from "lucide-react";
import {useLocale} from "next-intl";
import {Link} from "@/i18n/navigation";
import {formatPrice} from "@/lib/utils";
import {useCart} from "@/components/cart/cart-provider";
import {Button} from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

function getCopy(locale: string) {
  if (locale === "en") {
    return {
      title: "Cart",
      description: "Review your selected items before checkout.",
      subtotal: "Subtotal",
      delivery: "Delivery",
      total: "Total",
      checkout: "Checkout",
      clear: "Clear cart",
      emptyTitle: "Your cart is empty",
      emptyDescription: "Add something delicious from the menu.",
      backToMenu: "Back to menu",
      remove: "Remove item",
      open: "Open cart",
    };
  }

  return {
    title: "კალათა",
    description: "გადაამოწმეთ არჩეული პროდუქტები გადახდამდე.",
    subtotal: "ჯამი",
    delivery: "მიწოდება",
    total: "სულ",
    checkout: "გადახდა",
    clear: "კალათის გასუფთავება",
    emptyTitle: "კალათა ცარიელია",
    emptyDescription: "დაამატეთ რამე გემრიელი მენიუდან.",
    backToMenu: "მენიუში დაბრუნება",
    remove: "წაშლა",
    open: "კალათის გახსნა",
  };
}

export function CartDrawer() {
  const locale = useLocale();
  const copy = getCopy(locale);
  const {items, itemCount, subtotal, deliveryFee, total, removeItem, updateQty, clear} = useCart();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setOpen(true);
    window.addEventListener("cart:open", handleOpen);

    return () => {
      window.removeEventListener("cart:open", handleOpen);
    };
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="relative" aria-label={copy.open} title={copy.open}>
          <ShoppingBag className="h-4 w-4" />
          {itemCount > 0 ? (
            <span className="absolute -right-2 -top-2 rounded-full bg-violet-600 px-1.5 py-0.5 text-[10px] text-white">
              {itemCount}
            </span>
          ) : null}
        </Button>
      </SheetTrigger>

      <SheetContent side="right" className="flex flex-col gap-0 p-0">
        <SheetHeader className="border-b border-violet-100 px-5 py-4">
          <SheetTitle>{copy.title}</SheetTitle>
          <SheetDescription>{copy.description}</SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="rounded-full bg-violet-100 p-4 text-violet-700">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-zinc-900">{copy.emptyTitle}</h3>
            <p className="mt-1 text-sm text-zinc-600">{copy.emptyDescription}</p>
            <SheetClose asChild>
              <Button asChild className="mt-5 rounded-xl">
                <Link href="/menu">{copy.backToMenu}</Link>
              </Button>
            </SheetClose>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {items.map((item) => (
                <article
                  key={item.productId}
                  className="rounded-2xl border border-violet-100 bg-white p-3 shadow-sm transition hover:shadow"
                >
                  <div className="flex gap-3">
                    <div className="relative h-16 w-16 overflow-hidden rounded-xl bg-violet-50">
                      <Image
                        src={
                          item.imageUrl ||
                          "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg"
                        }
                        alt={locale === "ka" ? item.title_ka : item.title_en}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 font-medium text-zinc-900">
                        {locale === "ka" ? item.title_ka : item.title_en}
                      </p>
                      <p className="mt-1 text-sm text-zinc-500">{formatPrice(item.price, locale)}</p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-1 rounded-xl border border-violet-200 bg-violet-50/50 p-1">
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 rounded-lg"
                            onClick={() => updateQty(item.productId, item.quantity - 1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </Button>
                          <span className="min-w-6 text-center text-sm font-medium text-zinc-800">
                            {item.quantity}
                          </span>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 rounded-lg"
                            onClick={() => updateQty(item.productId, item.quantity + 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </Button>
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => removeItem(item.productId)}
                          aria-label={copy.remove}
                        >
                          <Trash2 className="mr-1 h-4 w-4" />
                          {copy.remove}
                        </Button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="space-y-3 border-t border-violet-100 bg-violet-50/40 px-4 py-4">
              <div className="space-y-1 text-sm">
                <div className="flex items-center justify-between text-zinc-700">
                  <span>{copy.subtotal}</span>
                  <span className="font-medium">{formatPrice(subtotal, locale)}</span>
                </div>
                <div className="flex items-center justify-between text-zinc-700">
                  <span>{copy.delivery}</span>
                  <span className="font-medium">{formatPrice(deliveryFee, locale)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-violet-100 pt-2 text-base text-zinc-900">
                  <span className="font-semibold">{copy.total}</span>
                  <span className="font-semibold text-violet-700">{formatPrice(total, locale)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={clear}
                  className="rounded-xl"
                >
                  {copy.clear}
                </Button>
                <SheetClose asChild>
                  <Button asChild className="rounded-xl">
                    <Link href="/checkout">{copy.checkout}</Link>
                  </Button>
                </SheetClose>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
