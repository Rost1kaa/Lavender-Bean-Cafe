export const CART_STORAGE_KEY = "lavender-bean-cart";
export const CART_MIN_QTY = 1;
export const CART_MAX_QTY = 20;

export type CartLineItem = {
  productId: string;
  slug: string;
  title_ka: string;
  title_en: string;
  price: number;
  imageUrl: string;
  quantity: number;
};

export type CartSummary = {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
};

function clampQuantity(value: number) {
  if (!Number.isFinite(value)) {
    return CART_MIN_QTY;
  }

  return Math.min(CART_MAX_QTY, Math.max(CART_MIN_QTY, Math.round(value)));
}

export function getCartSummary(items: CartLineItem[]): CartSummary {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const deliveryFee = 0;

  return {
    itemCount,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
  };
}

export function addCartItem(
  items: CartLineItem[],
  item: Omit<CartLineItem, "quantity">,
  quantity = 1,
) {
  const nextQuantity = clampQuantity(quantity);
  const existing = items.find((entry) => entry.productId === item.productId);

  if (!existing) {
    return [...items, {...item, quantity: nextQuantity}];
  }

  return items.map((entry) =>
    entry.productId === item.productId
      ? {...entry, quantity: clampQuantity(entry.quantity + nextQuantity)}
      : entry,
  );
}

export function removeCartItem(items: CartLineItem[], productId: string) {
  return items.filter((item) => item.productId !== productId);
}

export function updateCartItemQty(items: CartLineItem[], productId: string, quantity: number) {
  const nextQuantity = clampQuantity(quantity);

  return items.map((item) =>
    item.productId === productId
      ? {
          ...item,
          quantity: nextQuantity,
        }
      : item,
  );
}
