import {NextResponse} from "next/server";
import type {EmailOtpType} from "@supabase/supabase-js";
import {createSupabaseServerClient} from "@/lib/supabase/server";

function safePath(path: string | null, fallback: string) {
  if (!path || !path.startsWith("/") || path.startsWith("//")) {
    return fallback;
  }

  return path;
}

const allowedEmailTypes = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email",
  "email_change",
]);

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const typeParam = requestUrl.searchParams.get("type");
  const type = typeParam as EmailOtpType | null;
  const nextPath = safePath(requestUrl.searchParams.get("next"), "/");
  const loginUrl = new URL("/login", requestUrl.origin);
  loginUrl.searchParams.set("error", "oauth");

  const supabase = await createSupabaseServerClient();
  if (code) {
    const {error} = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(loginUrl);
    }
  } else if (tokenHash && type && allowedEmailTypes.has(type)) {
    const {error} = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (error) {
      return NextResponse.redirect(loginUrl);
    }
  } else {
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.redirect(new URL(nextPath, requestUrl.origin));
}
