import {NextResponse} from "next/server";
import type {EmailOtpType} from "@supabase/supabase-js";
import {routing, type AppLocale} from "@/i18n/routing";
import {ensureProfileForUser} from "@/lib/auth";
import {createSupabaseServerClient} from "@/lib/supabase/server";

const allowedEmailTypes = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email",
  "email_change",
]);

function normalizeLocale(locale: string): AppLocale {
  return routing.locales.includes(locale as AppLocale)
    ? (locale as AppLocale)
    : routing.defaultLocale;
}

function withLocale(locale: AppLocale, path: string) {
  if (
    path === "/ka" ||
    path.startsWith("/ka/") ||
    path === "/en" ||
    path.startsWith("/en/")
  ) {
    return path;
  }

  if (locale === routing.defaultLocale) {
    return path;
  }

  return `/${locale}${path}`;
}

function safePath(path: string | null, fallback: string) {
  if (!path || !path.startsWith("/") || path.startsWith("//")) {
    return fallback;
  }

  return path;
}

function defaultNextPath(type: string | null) {
  if (type === "recovery") {
    return "/auth/reset-password?mode=update";
  }

  if (type === "email_change" || type === "email") {
    return "/auth/change-email?status=confirmed";
  }

  return "/account/profile";
}

export async function GET(
  request: Request,
  {params}: {params: Promise<{locale: string}>},
) {
  const {locale: rawLocale} = await params;
  const locale = normalizeLocale(rawLocale);
  const requestUrl = new URL(request.url);

  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const typeParam = requestUrl.searchParams.get("type");
  const type = typeParam as EmailOtpType | null;

  const nextParam = requestUrl.searchParams.get("next");
  const resolvedNextPath = withLocale(
    locale,
    safePath(nextParam, defaultNextPath(typeParam)),
  );

  const redirectUrl = new URL(resolvedNextPath, requestUrl.origin);
  const supabase = await createSupabaseServerClient();

  let authError: string | null = null;

  if (code) {
    const {error} = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      authError = error.message;
    }
  } else if (tokenHash && type && allowedEmailTypes.has(type)) {
    const {error} = await supabase.auth.verifyOtp({type, token_hash: tokenHash});
    if (error) {
      authError = error.message;
    }
  }

  if (!authError) {
    const {
      data: {user},
    } = await supabase.auth.getUser();

    if (user) {
      await ensureProfileForUser(user);
    }
  }

  if (authError) {
    redirectUrl.searchParams.set("error", authError);
  }

  return NextResponse.redirect(redirectUrl);
}
