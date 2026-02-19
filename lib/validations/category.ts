import {z} from "zod";

export const categoryInputSchema = z.object({
  name_ka: z.string().min(2).max(120),
  name_en: z.string().min(2).max(120),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  sortOrder: z.coerce.number().int().min(0).max(9999),
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;
