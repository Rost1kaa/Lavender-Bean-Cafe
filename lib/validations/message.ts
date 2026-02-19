import {z} from "zod";

export const messageInputSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(255),
  message: z.string().min(10).max(2000),
});

export type MessageInput = z.infer<typeof messageInputSchema>;
