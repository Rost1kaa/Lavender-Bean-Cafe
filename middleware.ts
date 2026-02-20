import createIntlMiddleware from "next-intl/middleware";
import {NextRequest, NextResponse} from "next/server";
import {routing} from "@/i18n/routing";
import {createSupabaseMiddlewareClient} from "@/lib/supabase/middleware";

const handleI18nRouting = createIntlMiddleware(routing);

function getPathDetails(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  const maybeLocale = segments[0];
  const hasLocale = routing.locales.includes(maybeLocale as (typeof routing.locales)[number]);

  const locale = hasLocale
    ? (maybeLocale as (typeof routing.locales)[number])
    : routing.defaultLocale;

  const remaining = hasLocale ? `/${segments.slice(1).join("/")}` : pathname;
  const normalized = remaining === "/" || remaining === "" ? "/" : remaining;

  return {locale, pathname: normalized};
}

function withLocale(locale: string, path: string) {
  if (locale === routing.defaultLocale) {
    return path;
  }

  return `/${locale}${path}`;
}

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/auth/callback") {
    return NextResponse.next();
  }

  const response = handleI18nRouting(request);
  const {pathname, locale} = getPathDetails(request.nextUrl.pathname);

  const isProtected = pathname.startsWith("/account") || pathname.startsWith("/admin");
  if (!isProtected) {
    return response;
  }

  const supabase = createSupabaseMiddlewareClient(request, response);
  const {
    data: {user},
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = new URL(withLocale(locale, "/auth/login"), request.url);
    loginUrl.searchParams.set("redirect", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith("/admin")) {
    const {data: profile} = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      return NextResponse.redirect(new URL(withLocale(locale, "/account/profile"), request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
