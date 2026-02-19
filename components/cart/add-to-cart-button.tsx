"use client";

import {ShoppingCart} from "lucide-react";
import {useTranslations} from "next-intl";
import {toast} from "sonner";
import {Button} from "@/components/ui/button";
import {useCart} from "@/components/cart/cart-provider";

type AddToCartButtonProps = {
  item: {
    productId: string;
    slug: string;
    title_ka: string;
    title_en: string;
    price: number;
    imageUrl: string;
  };
  disabled?: boolean;
  quantity?: number;
};

export function AddToCartButton({item, disabled, quantity = 1}: AddToCartButtonProps) {
  const t = useTranslations();
  const {addItem} = useCart();

  return (
    <Button
      type="button"
      disabled={disabled}
      onClick={() => {
        addItem(item, quantity);
        toast.success(t("cart.added"));
      }}
      className="w-full gap-2"
    >
      <ShoppingCart className="h-4 w-4" />
      {t("common.addToCart")}
    </Button>
  );
}
