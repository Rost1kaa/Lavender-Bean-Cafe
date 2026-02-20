"use client";

import {useMemo, useState} from "react";
import {useSearchParams} from "next/navigation";
import {toast} from "sonner";
import {Link, useRouter} from "@/i18n/navigation";
import {getAuthCopy} from "@/lib/auth/copy";
import {createSupabaseBrowserClient} from "@/lib/supabase/client";
import {CaptchaBlock} from "@/components/auth/captcha-block";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";

const copy = {
  ka: {
    requestDescription:
      "შეიყვანე ელფოსტა და გამოგიგზავნით პაროლის აღდგენის ბმულს.",
    updateDescription: "შეიყვანე ახალი პაროლი.",
    email: "ელფოსტა",
    password: "ახალი პაროლი",
    confirmPassword: "გაიმეორე პაროლი",
    requestSubmit: "ბმულის გაგზავნა",
    updateSubmit: "პაროლის განახლება",
    backToLogin: "შესვლაზე დაბრუნება",
    successRequest: "აღდგენის ბმული წარმატებით გამოგზავნილია.",
    successUpdate: "პაროლი წარმატებით განახლდა.",
    passwordMismatch: "პაროლები ერთმანეთს არ ემთხვევა.",
    passwordTooShort: "პაროლი მინიმუმ 6 სიმბოლო უნდა იყოს.",
    requestLinkAgain: "ახალი ბმულის გაგზავნა",
    modeUpdateReady:
      "ბმული დადასტურდა. ახლა შეგიძლია ახალი პაროლი დააყენო.",
  },
  en: {
    requestDescription: "Enter your email and we will send a password reset link.",
    updateDescription: "Set your new password.",
    email: "Email",
    password: "New password",
    confirmPassword: "Confirm password",
    requestSubmit: "Send reset link",
    updateSubmit: "Update password",
    backToLogin: "Back to login",
    successRequest: "Password reset link has been sent.",
    successUpdate: "Password updated successfully.",
    passwordMismatch: "Passwords do not match.",
    passwordTooShort: "Password must be at least 6 characters.",
    requestLinkAgain: "Send a new link",
    modeUpdateReady: "Your recovery link is confirmed. Set your new password.",
  },
} as const;

type ResetPasswordApiSuccess = {
  ok: true;
  data: {message: string};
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

function isResetSuccess(payload: unknown): payload is ResetPasswordApiSuccess {
  return (
    typeof payload === "object" &&
    payload !== null &&
    "ok" in payload &&
    payload.ok === true &&
    "data" in payload &&
    typeof payload.data === "object" &&
    payload.data !== null &&
    "message" in payload.data &&
    typeof payload.data.message === "string"
  );
}

export function ResetPasswordForm({locale}: {locale: "ka" | "en"}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const authCopy = useMemo(() => getAuthCopy(locale), [locale]);
  const t = useMemo(() => copy[locale], [locale]);
  const error = searchParams.get("error");
  const mode = searchParams.get("mode");
  const isUpdateMode = mode === "update";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);

  async function handleSendResetLink(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setInlineError(null);

    if (!captchaToken) {
      setInlineError(authCopy.captchaRequired);
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          email,
          locale,
          captchaToken,
        }),
      });

      const payload = (await response.json()) as unknown;

      if (!response.ok) {
        setInlineError(getApiErrorMessage(payload, authCopy.resetPasswordRequestError));
        return;
      }

      if (!isResetSuccess(payload)) {
        setInlineError(authCopy.resetPasswordRequestError);
        return;
      }

      setRequestSent(true);
      toast.success(payload.data.message);
    } catch {
      setInlineError(authCopy.resetPasswordRequestError);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleUpdatePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (password.length < 6) {
      toast.error(t.passwordTooShort);
      return;
    }

    if (password !== confirmPassword) {
      toast.error(t.passwordMismatch);
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const {error: updateError} = await supabase.auth.updateUser({password});
      if (updateError) {
        throw updateError;
      }

      toast.success(t.successUpdate);
      router.replace("/auth/login");
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Password update failed";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
      ) : null}

      {inlineError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {inlineError}
        </div>
      ) : null}

      {isUpdateMode ? (
        <>
          <p className="text-sm text-zinc-600">{t.updateDescription}</p>
          <p className="rounded-lg border border-violet-200 bg-violet-50 p-3 text-sm text-violet-700">
            {t.modeUpdateReady}
          </p>
          <form className="space-y-4" onSubmit={handleUpdatePassword}>
            <div className="space-y-2">
              <Label htmlFor="new-password">{t.password}</Label>
              <Input
                id="new-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">{t.confirmPassword}</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {t.updateSubmit}
            </Button>
          </form>
        </>
      ) : (
        <>
          <p className="text-sm text-zinc-600">{t.requestDescription}</p>
          <form className="space-y-4" onSubmit={handleSendResetLink}>
            <div className="space-y-2">
              <Label htmlFor="reset-email">{t.email}</Label>
              <Input
                id="reset-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <CaptchaBlock
              locale={locale}
              onTokenChange={(token) => {
                setCaptchaToken(token);
                if (token) {
                  setInlineError(null);
                }
              }}
              errorMessage={inlineError === authCopy.captchaRequired ? authCopy.captchaRequired : null}
            />

            <Button type="submit" className="w-full" disabled={isLoading || !captchaToken}>
              {requestSent ? t.requestLinkAgain : t.requestSubmit}
            </Button>
          </form>
        </>
      )}

      <Link href="/auth/login" className="block text-center text-sm text-violet-700 hover:underline">
        {t.backToLogin}
      </Link>
    </div>
  );
}
