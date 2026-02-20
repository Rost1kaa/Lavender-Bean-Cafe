"use client";

import ReCAPTCHA from "react-google-recaptcha";
import {resolveAuthLocale, type AuthLocale} from "@/lib/auth/copy";
import {clientEnv} from "@/lib/env";
import {cn} from "@/lib/utils";

type CaptchaBlockProps = {
  locale?: AuthLocale;
  errorMessage?: string | null;
  className?: string;
  onTokenChange: (token: string | null) => void;
};

export function CaptchaBlock({
  locale = "ka",
  errorMessage,
  className,
  onTokenChange,
}: CaptchaBlockProps) {
  const resolvedLocale = resolveAuthLocale(locale);

  return (
    <div className={cn("space-y-2", className)}>
      <div className="w-full overflow-hidden rounded-xl border border-violet-200 bg-violet-50/40 p-3">
        <ReCAPTCHA
          sitekey={clientEnv.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
          onChange={onTokenChange}
          onExpired={() => onTokenChange(null)}
          hl={resolvedLocale}
        />
      </div>
      {errorMessage ? (
        <p className="text-sm text-red-600">{errorMessage}</p>
      ) : null}
    </div>
  );
}
