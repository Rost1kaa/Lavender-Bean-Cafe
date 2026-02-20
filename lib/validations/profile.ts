import {z} from "zod";

const phoneRegex = /^[0-9+\-\s()]{6,20}$/;

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((value) => value.length === 0 || phoneRegex.test(value), {
      message: "Invalid phone format",
    }),
  about: z.string().trim().max(500),
  avatarUrl: z.union([z.string().trim().url(), z.literal("")]),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
