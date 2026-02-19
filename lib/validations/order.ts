import {z} from "zod";

export const checkoutItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1).max(20),
});

export const createCheckoutSchema = z.object({
  items: z.array(checkoutItemSchema).min(1),
  locale: z.enum(["ka", "en"]),
});

export const orderStatusSchema = z.enum([
  "pending",
  "paid",
  "preparing",
  "delivered",
  "cancelled",
]);

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
});

export type CreateCheckoutInput = z.infer<typeof createCheckoutSchema>;
