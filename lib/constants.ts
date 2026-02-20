export type OrderStatus = "pending" | "paid" | "preparing" | "delivered" | "cancelled";

export const orderStatuses: OrderStatus[] = [
  "pending",
  "paid",
  "preparing",
  "delivered",
  "cancelled",
];
