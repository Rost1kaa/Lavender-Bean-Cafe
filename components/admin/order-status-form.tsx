"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {useLocale, useTranslations} from "next-intl";
import {toast} from "sonner";
import {Button} from "@/components/ui/button";

type OrderStatus = "pending" | "paid" | "preparing" | "delivered" | "cancelled";

const statuses: OrderStatus[] = ["pending", "paid", "preparing", "delivered", "cancelled"];

export function OrderStatusForm({orderId, current}: {orderId: string; current: OrderStatus}) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(current);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const copy =
    locale === "en"
      ? {
          saved: "Order status updated",
          failed: "Could not update order status",
        }
      : {
          saved: "შეკვეთის სტატუსი განახლდა",
          failed: "შეკვეთის სტატუსის განახლება ვერ მოხერხდა",
        };

  return (
    <form
      className="flex items-center gap-2"
      onSubmit={async (event) => {
        event.preventDefault();
        setIsSubmitting(true);
        try {
          const response = await fetch(`/api/admin/orders/${orderId}/status`, {
            method: "PATCH",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({status}),
          });

          if (!response.ok) {
            toast.error(copy.failed);
            return;
          }

          toast.success(copy.saved);
          router.refresh();
        } finally {
          setIsSubmitting(false);
        }
      }}
    >
      <select
        value={status}
        onChange={(event) => setStatus(event.target.value as OrderStatus)}
        className="h-9 rounded-xl border border-violet-200 bg-white px-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300"
      >
        {statuses.map((item) => (
          <option key={item} value={item}>
            {t(`orderStatus.${item}`)}
          </option>
        ))}
      </select>
      <Button size="sm" type="submit" disabled={isSubmitting} className="rounded-xl">
        {t("common.save")}
      </Button>
    </form>
  );
}
