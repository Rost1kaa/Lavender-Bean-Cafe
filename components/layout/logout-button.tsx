"use client";

import {useTranslations} from "next-intl";
import {useRouter} from "@/i18n/navigation";
import {Button, type ButtonProps} from "@/components/ui/button";

export function LogoutButton({
  className,
  variant = "ghost",
  size = "sm",
}: {
  className?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
}) {
  const t = useTranslations();
  const router = useRouter();

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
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
