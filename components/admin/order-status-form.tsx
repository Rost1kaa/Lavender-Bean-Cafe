"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import {useTranslations} from "next-intl";
import type {OrderStatus} from "@prisma/client";
import {Button} from "@/components/ui/button";

const statuses: OrderStatus[] = ["pending", "paid", "preparing", "delivered", "cancelled"];

export function OrderStatusForm({orderId, current}: {orderId: string; current: OrderStatus}) {
  const t = useTranslations();
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(current);
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <form
      className="flex items-center gap-2"
      onSubmit={async (event) => {
        event.preventDefault();
        setIsSubmitting(true);
        try {
          await fetch(`/api/admin/orders/${orderId}/status`, {
            method: "PATCH",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({status}),
          });
          router.refresh();
        } finally {
          setIsSubmitting(false);
        }
      }}
    >
      <select
        value={status}
        onChange={(event) => setStatus(event.target.value as OrderStatus)}
        className="h-9 rounded-md border border-violet-200 bg-white px-2 text-sm"
      >
        {statuses.map((item) => (
          <option key={item} value={item}>
            {t(`orderStatus.${item}`)}
          </option>
        ))}
      </select>
      <Button size="sm" type="submit" disabled={isSubmitting}>
        {t("common.save")}
      </Button>
    </form>
  );
}
