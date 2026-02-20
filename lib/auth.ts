import {redirect} from "next/navigation";
import {prisma} from "@/lib/prisma";
import {withPrismaReadRetry} from "@/lib/prisma-retry";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import {routing, type AppLocale} from "@/i18n/routing";

function normalizeLocale(locale: string): AppLocale {
  return routing.locales.includes(locale as AppLocale)
    ? (locale as AppLocale)
    : routing.defaultLocale;
}

export function localePrefix(locale: string) {
  const normalized = normalizeLocale(locale);
  return normalized === routing.defaultLocale ? "" : `/${normalized}`;
}

export async function getSessionUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: {user},
  } = await supabase.auth.getUser();

  return user;
}

export async function getCurrentProfile() {
  const user = await getSessionUser();
  if (!user) {
    return null;
  }

  const profile = await withPrismaReadRetry(() =>
    prisma.profile.findUnique({
      where: {id: user.id},
    }),
  );

  return {user, profile};
}

export async function ensureProfileForUser(user: {id: string; email?: string | null; user_metadata?: Record<string, unknown>}) {
  const fullName =
    typeof user.user_metadata?.full_name === "string" && user.user_metadata.full_name.trim().length > 1
      ? user.user_metadata.full_name
      : user.email?.split("@")[0] ?? "Cafe User";

  return prisma.profile.upsert({
    where: {id: user.id},
    update: {
      email: user.email ?? "",
      fullName,
    },
    create: {
      id: user.id,
      email: user.email ?? "",
      fullName,
      role: "user",
    },
  });
}

export async function requireUser(locale: string) {
  const user = await getSessionUser();
  if (!user) {
    redirect(`${localePrefix(locale)}/auth/login`);
  }

  return user;
}

export async function requireAdmin(locale: string) {
  const user = await requireUser(locale);

  const profile = await withPrismaReadRetry(() =>
    prisma.profile.findUnique({
      where: {id: user.id},
      select: {role: true},
    }),
  );

  if (profile?.role !== "admin") {
    redirect(`${localePrefix(locale)}/account`);
  }

  return user;
}
