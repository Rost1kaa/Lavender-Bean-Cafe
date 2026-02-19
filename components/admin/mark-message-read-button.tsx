"use client";

import {useTransition} from "react";
import {useRouter} from "next/navigation";
import {useTranslations} from "next-intl";
import {Button} from "@/components/ui/button";

export function MarkMessageReadButton({id, isRead}: {id: string; isRead: boolean}) {
  const t = useTranslations();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      size="sm"
      variant="outline"
      disabled={isRead || pending}
      onClick={() => {
        startTransition(async () => {
          await fetch(`/api/admin/messages/${id}/read`, {method: "PATCH"});
          router.refresh();
        });
      }}
    >
      {isRead ? t("admin.markRead") : t("admin.markRead")}
    </Button>
  );
}
