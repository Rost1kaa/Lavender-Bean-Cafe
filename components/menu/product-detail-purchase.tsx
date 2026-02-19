"use client";

import {useState} from "react";
import {useTranslations} from "next-intl";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {useCart} from "@/components/cart/cart-provider";
import {toast} from "sonner";

type ProductDetailPurchaseProps = {
  product: {
    id: string;
    slug: string;
    title_ka: string;
    title_en: string;
    price: number;
    imageUrl: string;
    isAvailable: boolean;
  };
};

export function ProductDetailPurchase({product}: ProductDetailPurchaseProps) {
  const t = useTranslations();
  const {addItem} = useCart();
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-zinc-700">{t("common.quantity")}</label>
      <Input
        type="number"
        min={1}
        max={20}
        value={quantity}
        onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
        className="max-w-[140px]"
      />
      <Button
        disabled={!product.isAvailable}
        onClick={() => {
          addItem(
            {
              productId: product.id,
              slug: product.slug,
              title_ka: product.title_ka,
              title_en: product.title_en,
              price: product.price,
              imageUrl: product.imageUrl,
            },
            quantity,
          );
          toast.success(t("cart.added"));
        }}
      >
        {t("common.addToCart")}
      </Button>
    </div>
  );
}
