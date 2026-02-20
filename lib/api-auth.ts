import {NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import {withPrismaReadRetry} from "@/lib/prisma-retry";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import {ensureProfileForUser} from "@/lib/auth";

export async function getApiUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: {user},
  } = await supabase.auth.getUser();

  return user;
}

export async function requireApiUser() {
  const user = await getApiUser();
  if (!user) {
    return {
      error: NextResponse.json({error: "Unauthorized"}, {status: 401}),
      user: null,
    };
  }

  await ensureProfileForUser(user);

  return {error: null, user};
}

export async function requireApiAdmin() {
  const auth = await requireApiUser();
  if (!auth.user) {
    return {error: auth.error, user: null};
  }

  const profile = await withPrismaReadRetry(() =>
    prisma.profile.findUnique({
      where: {id: auth.user.id},
      select: {role: true},
    }),
  );

  if (profile?.role !== "admin") {
    return {
      error: NextResponse.json({error: "Forbidden"}, {status: 403}),
      user: null,
    };
  }

  return {error: null, user: auth.user};
}
