import type {OrderStatus} from "@prisma/client";

export const orderStatuses: OrderStatus[] = [
  "pending",
  "paid",
  "preparing",
  "delivered",
  "cancelled",
];
