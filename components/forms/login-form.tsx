"use client";

import {zodResolver} from "@hookform/resolvers/zod";
import {useLocale, useTranslations} from "next-intl";
import {useMemo, useState} from "react";
import {useForm} from "react-hook-form";
import {z} from "zod";
import {useRouter} from "@/i18n/navigation";
import {useSearchParams} from "next/navigation";
import {toast} from "sonner";
import {getAuthCopy, resolveAuthLocale} from "@/lib/auth/copy";
import {CaptchaBlock} from "@/components/auth/captcha-block";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type LoginInput = z.infer<typeof loginSchema>;

type LoginSuccessPayload = {
  ok: true;
  data: {userId: string};
};

function getApiErrorMessage(payload: unknown, fallback: string) {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof payload.error === "object" &&
    payload.error !== null &&
    "message" in payload.error &&
    typeof payload.error.message === "string"
  ) {
    return payload.error.message;
  }

  return fallback;
}

function isLoginSuccessPayload(payload: unknown): payload is LoginSuccessPayload {
  return (
    typeof payload === "object" &&
    payload !== null &&
    "ok" in payload &&
    payload.ok === true &&
    "data" in payload &&
    typeof payload.data === "object" &&
    payload.data !== null &&
    "userId" in payload.data &&
    typeof payload.data.userId === "string"
  );
}

export function LoginForm() {
  const t = useTranslations();
  const locale = resolveAuthLocale(useLocale());
  const router = useRouter();
  const params = useSearchParams();
  const copy = useMemo(() => getAuthCopy(locale), [locale]);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const initialError = params.get("error");
  const [errorMessage, setErrorMessage] = useState<string | null>(
    initialError === "oauth" ? copy.oauthCallbackFailed : initialError,
  );
  const {
    register,
    handleSubmit,
    formState: {errors, isSubmitting},
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        setErrorMessage(null);
        if (!captchaToken) {
          setErrorMessage(copy.captchaRequired);
          return;
        }

        try {
          const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
              ...values,
              locale,
              captchaToken,
            }),
          });

          const payload = (await response.json()) as unknown;

          if (!response.ok) {
            setErrorMessage(getApiErrorMessage(payload, copy.loginUnexpectedError));
            return;
          }

          if (!isLoginSuccessPayload(payload)) {
            setErrorMessage(copy.loginUnexpectedError);
            return;
          }

          toast.success(t("auth.loginSuccess"));
          const redirectTo = params.get("redirect") ?? "/account/profile";
          router.push(redirectTo);
          router.refresh();
        } catch {
          setErrorMessage(copy.loginUnexpectedError);
        }
      })}
    >
      {errorMessage ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage}
        </p>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="email">{t("auth.email")}</Label>
        <Input id="email" type="email" {...register("email")} />
        {errors.email ? <p className="text-sm text-red-600">{errors.email.message}</p> : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">{t("auth.password")}</Label>
        <Input id="password" type="password" {...register("password")} />
        {errors.password ? <p className="text-sm text-red-600">{errors.password.message}</p> : null}
      </div>

      <CaptchaBlock
        locale={locale}
        onTokenChange={(token) => {
          setCaptchaToken(token);
          if (token) {
            setErrorMessage(null);
          }
        }}
        errorMessage={errorMessage === copy.captchaRequired ? copy.captchaRequired : null}
      />

      <Button type="submit" disabled={isSubmitting || !captchaToken} className="w-full rounded-xl">
        {t("auth.loginSubmit")}
      </Button>
    </form>
  );
}
