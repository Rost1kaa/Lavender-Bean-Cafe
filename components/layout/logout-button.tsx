"use client";

import {useTranslations} from "next-intl";
import {useRouter} from "@/i18n/navigation";
import {Button} from "@/components/ui/button";

export function LogoutButton() {
  const t = useTranslations();
  const router = useRouter();

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={async () => {
        await fetch("/api/auth/logout", {method: "POST"});
        router.replace("/");
        router.refresh();
      }}
    >
      {t("common.logout")}
    </Button>
  );
}
