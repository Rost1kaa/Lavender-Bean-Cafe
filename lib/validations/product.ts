import {z} from "zod";

export const productInputSchema = z.object({
  title_ka: z.string().min(2).max(160),
  title_en: z.string().min(2).max(160),
  description_ka: z.string().min(6).max(2000),
  description_en: z.string().min(6).max(2000),
  allergens_ka: z.string().max(1000).optional().or(z.literal("")),
  allergens_en: z.string().max(1000).optional().or(z.literal("")),
  ingredients_ka: z.string().max(1000).optional().or(z.literal("")),
  ingredients_en: z.string().max(1000).optional().or(z.literal("")),
  price: z.coerce.number().positive().max(10000),
  categoryId: z.string().uuid(),
  slug: z
    .string()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/),
  imageUrls: z.array(z.string().url()).min(1),
  isAvailable: z.coerce.boolean(),
});

export type ProductInput = z.infer<typeof productInputSchema>;
