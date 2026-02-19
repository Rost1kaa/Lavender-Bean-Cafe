import {z} from "zod";

export const profileUpdateSchema = z.object({
  fullName: z.string().min(2).max(120),
  phone: z.string().max(30).optional().or(z.literal("")),
  deliveryNotes: z.string().max(500).optional().or(z.literal("")),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
