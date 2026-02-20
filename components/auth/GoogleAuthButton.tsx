"use client";

import {useState} from "react";
import {toast} from "sonner";
import {getAuthCopy, resolveAuthLocale, type AuthLocale} from "@/lib/auth/copy";
import {createSupabaseBrowserClient} from "@/lib/supabase/client";
import {cn} from "@/lib/utils";
import {Button, type ButtonProps} from "@/components/ui/button";

type GoogleAuthButtonProps = {
  locale?: AuthLocale;
  label?: string;
  nextPath?: string;
  className?: string;
  variant?: ButtonProps["variant"];
};

const googleIconPath =
  "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.56c2.08-1.92 3.28-4.75 3.28-8.1Z";
const googleIconPath2 =
  "M12 23c2.97 0 5.46-.98 7.28-2.65l-3.56-2.77c-.99.66-2.26 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.16v2.85A11 11 0 0 0 12 23Z";
const googleIconPath3 =
  "M5.84 14.11a6.61 6.61 0 0 1 0-4.22V7.04H2.16a11 11 0 0 0 0 9.92l3.68-2.85Z";
const googleIconPath4 =
  "M12 5.36c1.62 0 3.08.56 4.23 1.65l3.17-3.17A10.58 10.58 0 0 0 12 1 11 11 0 0 0 2.16 7.04l3.68 2.85C6.71 7.29 9.14 5.36 12 5.36Z";

export function GoogleAuthButton({
  locale = "ka",
  label,
  nextPath,
  className,
  variant = "outline",
}: GoogleAuthButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const resolvedLocale = resolveAuthLocale(locale);
  const copy = getAuthCopy(resolvedLocale);
  const buttonLabel = label ?? copy.googleContinue;

  async function handleGoogleSignIn() {
    setIsLoading(true);
    try {
      const redirectBase = `${window.location.origin}/auth/callback`;
      const redirectTo = nextPath
        ? `${redirectBase}?next=${encodeURIComponent(nextPath)}`
        : redirectBase;

      const supabase = createSupabaseBrowserClient();
      const {error} = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
        },
      });

      if (error) {
        toast.error(copy.oauthCallbackFailed);
        setIsLoading(false);
      }
    } catch {
      toast.error(copy.oauthCallbackFailed);
      setIsLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      onClick={() => void handleGoogleSignIn()}
      disabled={isLoading}
      className={cn(
        "w-full rounded-xl border-violet-200 bg-white text-zinc-700 shadow-sm transition-all duration-200",
        "hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700",
        "active:translate-y-px",
        className,
      )}
    >
      <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-white">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path fill="#4285F4" d={googleIconPath} />
          <path fill="#34A853" d={googleIconPath2} />
          <path fill="#FBBC05" d={googleIconPath3} />
          <path fill="#EA4335" d={googleIconPath4} />
        </svg>
      </span>
      {buttonLabel}
    </Button>
  );
}

