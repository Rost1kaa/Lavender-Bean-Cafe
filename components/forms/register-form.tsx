"use client";

import {zodResolver} from "@hookform/resolvers/zod";
import {useLocale, useTranslations} from "next-intl";
import {useMemo, useState} from "react";
import {useForm, useWatch} from "react-hook-form";
import {z} from "zod";
import {useRouter} from "@/i18n/navigation";
import {toast} from "sonner";
import {getAuthCopy, resolveAuthLocale} from "@/lib/auth/copy";
import {evaluatePasswordStrength} from "@/lib/auth/password-strength";
import {CaptchaBlock} from "@/components/auth/captcha-block";
import {PasswordStrength} from "@/components/auth/password-strength";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";

const registerSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});
const emailValidationSchema = z.string().email();

type RegisterInput = z.infer<typeof registerSchema>;

type RegisterSuccessPayload = {
  ok: true;
  data: {
    needsEmailConfirmation: boolean;
    message?: string;
  };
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

function isRegisterSuccessPayload(payload: unknown): payload is RegisterSuccessPayload {
  return (
    typeof payload === "object" &&
    payload !== null &&
    "ok" in payload &&
    payload.ok === true &&
    "data" in payload &&
    typeof payload.data === "object" &&
    payload.data !== null &&
    "needsEmailConfirmation" in payload.data &&
    typeof payload.data.needsEmailConfirmation === "boolean"
  );
}

export function RegisterForm() {
  const t = useTranslations();
  const locale = resolveAuthLocale(useLocale());
  const copy = useMemo(() => getAuthCopy(locale), [locale]);
  const router = useRouter();
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    formState: {errors, isSubmitting},
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
    },
  });

  const passwordValue = useWatch({
    control,
    name: "password",
  });
  const emailValue = useWatch({
    control,
    name: "email",
  });

  const passwordResult = useMemo(
    () => evaluatePasswordStrength(passwordValue ?? ""),
    [passwordValue],
  );
  const isEmailValid = useMemo(
    () => emailValidationSchema.safeParse(emailValue ?? "").success,
    [emailValue],
  );
  const canSubmit =
    passwordResult.isValid && isEmailValid && Boolean(captchaToken) && !isSubmitting;

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        setErrorMessage(null);
        if (!passwordResult.isValid) {
          setErrorMessage(copy.passwordRequirementsNotMet);
          return;
        }

        if (!captchaToken) {
          setErrorMessage(copy.captchaRequired);
          return;
        }

        try {
          const response = await fetch("/api/auth/register", {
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
            setErrorMessage(getApiErrorMessage(payload, copy.registerUnexpectedError));
            return;
          }

          if (!isRegisterSuccessPayload(payload)) {
            setErrorMessage(copy.registerUnexpectedError);
            return;
          }

          if (payload.data.needsEmailConfirmation) {
            toast.success(payload.data.message ?? copy.registerEmailConfirmationSent);
            router.push("/auth/login");
            return;
          }

          toast.success(t("auth.registerSuccess"));
          router.push("/account/profile");
          router.refresh();
        } catch {
          setErrorMessage(copy.registerUnexpectedError);
        }
      })}
    >
      {errorMessage ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage}
        </p>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="fullName">{t("auth.fullName")}</Label>
        <Input id="fullName" {...register("fullName")} />
        {errors.fullName ? <p className="text-sm text-red-600">{errors.fullName.message}</p> : null}
      </div>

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

      <PasswordStrength password={passwordValue ?? ""} locale={locale} />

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

      <Button type="submit" disabled={!canSubmit} className="w-full rounded-xl">
        {t("auth.registerSubmit")}
      </Button>
    </form>
  );
}
