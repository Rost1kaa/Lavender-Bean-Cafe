"use client";

import {useMemo, useState} from "react";
import {toast} from "sonner";
import {useCart} from "@/components/cart/cart-provider";
import {QuantitySelector} from "@/components/product/QuantitySelector";
import {Accordion} from "@/components/ui/accordion";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import {formatPrice} from "@/lib/utils";

type ProductInfoProps = {
  locale: string;
  product: {
    id: string;
    slug: string;
    title_ka: string;
    title_en: string;
    description_ka: string;
    description_en: string;
    allergens_ka: string | null;
    allergens_en: string | null;
    ingredients_ka: string | null;
    ingredients_en: string | null;
    isAvailable: boolean;
    price: number;
    imageUrl: string;
    category: {
      name_ka: string;
      name_en: string;
    };
  };
};

function splitTags(value: string | null | undefined) {
  if (!value) {
    return [];
  }

  return Array.from(
    new Set(
      value
        .split(/[,;\n|]+/g)
        .map((entry) => entry.trim())
        .filter(Boolean),
    ),
  );
}

function getCopy(locale: string) {
  if (locale === "en") {
    return {
      available: "Available",
      unavailable: "Out of stock",
      description: "Description",
      more: "More",
      less: "Show less",
      allergens: "Allergens",
      noAllergens: "No allergens listed.",
      ingredients: "Ingredients",
      noIngredients: "Ingredients are not specified yet.",
      addToCart: "Add to cart",
      addedToCart: "Added to cart",
      quantity: "Quantity",
      decrease: "Decrease quantity",
      increase: "Increase quantity",
    };
  }

  return {
    available: "ხელმისაწვდომია",
    unavailable: "ამოწურულია",
    description: "აღწერა",
    more: "მეტი",
    less: "დახურვა",
    allergens: "ალერგენები",
    noAllergens: "ალერგენები მითითებული არ არის.",
    ingredients: "ინგრედიენტები",
    noIngredients: "ინგრედიენტები ჯერ არ არის მითითებული.",
    addToCart: "კალათაში დამატება",
    addedToCart: "დამატებულია კალათაში",
    quantity: "რაოდენობა",
    decrease: "რაოდენობის შემცირება",
    increase: "რაოდენობის გაზრდა",
  };
}

export function ProductInfo({locale, product}: ProductInfoProps) {
  const copy = getCopy(locale);
  const {addItem} = useCart();
  const [quantity, setQuantity] = useState(1);
  const [expandedDescription, setExpandedDescription] = useState(false);

  const title = locale === "ka" ? product.title_ka : product.title_en;
  const categoryName = locale === "ka" ? product.category.name_ka : product.category.name_en;
  const description = locale === "ka" ? product.description_ka : product.description_en;
  const ingredients = locale === "ka" ? product.ingredients_ka : product.ingredients_en;
  const allergens = locale === "ka" ? product.allergens_ka : product.allergens_en;

  const allergenList = useMemo(() => splitTags(allergens), [allergens]);
  const ingredientsList = useMemo(() => splitTags(ingredients), [ingredients]);

  const shouldTruncateDescription = description.length > 220;
  const visibleDescription =
    shouldTruncateDescription && !expandedDescription
      ? `${description.slice(0, 220).trimEnd()}...`
      : description;

  const handleAddToCart = () => {
    if (!product.isAvailable) {
      return;
    }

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
    toast.success(copy.addedToCart);
    window.dispatchEvent(new Event("cart:open"));
  };

  return (
    <article className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm md:p-7">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-violet-100 text-violet-700">{categoryName}</Badge>
          <Badge variant={product.isAvailable ? "secondary" : "destructive"}>
            {product.isAvailable ? copy.available : copy.unavailable}
          </Badge>
        </div>

        <h1 className="text-3xl font-semibold leading-tight text-zinc-900 md:text-4xl">{title}</h1>

        <p className="text-3xl font-bold tracking-tight text-violet-700 md:text-[2rem]">
          {formatPrice(product.price, locale)}
        </p>
      </div>

      <div className="mt-6 space-y-5">
        <section className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">{copy.description}</h2>
          <p className="text-base leading-7 text-zinc-700">{visibleDescription}</p>
          {shouldTruncateDescription ? (
            <button
              type="button"
              className="text-sm font-semibold text-violet-700 transition hover:text-violet-600"
              onClick={() => setExpandedDescription((prev) => !prev)}
            >
              {expandedDescription ? copy.less : copy.more}
            </button>
          ) : null}
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">{copy.allergens}</h2>
          {allergenList.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {allergenList.map((allergen) => (
                <span
                  key={allergen}
                  className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-medium text-violet-800"
                >
                  {allergen}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-zinc-500">{copy.noAllergens}</p>
          )}
        </section>

        <Accordion
          defaultValue="ingredients"
          items={[
            {
              id: "ingredients",
              title: copy.ingredients,
              content:
                ingredientsList.length > 0 ? (
                  <ul className="space-y-2 text-sm text-zinc-700">
                    {ingredientsList.map((ingredient) => (
                      <li key={ingredient} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                        <span>{ingredient}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-zinc-500">{copy.noIngredients}</p>
                ),
            },
          ]}
        />
      </div>

      <div className="mt-7 rounded-2xl border border-violet-100 bg-violet-50/40 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold text-zinc-700">{copy.quantity}</span>
          <QuantitySelector
            value={quantity}
            onChange={setQuantity}
            labels={{
              quantity: copy.quantity,
              decrease: copy.decrease,
              increase: copy.increase,
            }}
          />
        </div>

        <Button
          type="button"
          disabled={!product.isAvailable}
          onClick={handleAddToCart}
          className="h-12 w-full rounded-2xl bg-gradient-to-r from-violet-600 to-violet-500 text-base font-semibold shadow-sm transition hover:from-violet-500 hover:to-violet-400 active:scale-[0.99]"
        >
          {copy.addToCart}
        </Button>
      </div>
    </article>
  );
}
