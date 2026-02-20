import {apiError, apiSuccess} from "@/lib/api/response";
import {requireApiUser} from "@/lib/api-auth";
import {prisma} from "@/lib/prisma";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import {profileUpdateSchema} from "@/lib/validations/profile";

const copy = {
  ka: {
    invalidBody: "მონაცემები არასწორია.",
    updateFailed: "პროფილის განახლება ვერ მოხერხდა.",
  },
  en: {
    invalidBody: "Invalid request body.",
    updateFailed: "Failed to update profile.",
  },
} as const;

export async function PATCH(request: Request) {
  const auth = await requireApiUser();
  if (auth.error || !auth.user) {
    return auth.error;
  }

  const locale = request.headers.get("x-locale") === "en" ? "en" : "ka";
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return apiError(400, "BAD_REQUEST", copy[locale].invalidBody);
  }

  const parsed = profileUpdateSchema.safeParse(payload);
  if (!parsed.success) {
    return apiError(400, "VALIDATION_ERROR", copy[locale].invalidBody, parsed.error.flatten());
  }

  try {
    const profile = await prisma.profile.update({
      where: {id: auth.user.id},
      data: {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone || null,
        deliveryNotes: parsed.data.about || null,
        email: auth.user.email ?? "",
      },
      select: {id: true},
    });

    const supabase = await createSupabaseServerClient();
    await supabase.auth.updateUser({
      data: {
        full_name: parsed.data.fullName,
        avatar_url: parsed.data.avatarUrl || null,
      },
    });

    return apiSuccess({id: profile.id});
  } catch {
    return apiError(500, "INTERNAL_ERROR", copy[locale].updateFailed);
  }
}

