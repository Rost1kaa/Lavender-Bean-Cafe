"use client";

import {useTransition} from "react";
import {useRouter} from "next/navigation";
import {useLocale, useTranslations} from "next-intl";
import {toast} from "sonner";
import {Button} from "@/components/ui/button";

export function MarkMessageReadButton({id, isRead}: {id: string; isRead: boolean}) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const copy =
    locale === "en"
      ? {
          mark: "Mark as read",
          already: "Read",
          success: "Message marked as read",
          failed: "Could not update message",
        }
      : {
          mark: "წაკითხვად მონიშვნა",
          already: "წაკითხულია",
          success: "შეტყობინება წაკითხულად მონიშნა",
          failed: "შეტყობინების განახლება ვერ მოხერხდა",
        };

  return (
    <Button
      size="sm"
      variant="outline"
      className="rounded-xl"
      disabled={isRead || pending}
      onClick={() => {
        startTransition(async () => {
          const response = await fetch(`/api/admin/messages/${id}/read`, {method: "PATCH"});
          if (!response.ok) {
            toast.error(copy.failed);
            return;
          }

          toast.success(copy.success);
          router.refresh();
        });
      }}
    >
      {isRead ? copy.already : copy.mark || t("admin.markRead")}
    </Button>
  );
}
