import {NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import {requireApiUser} from "@/lib/api-auth";
import {profileUpdateSchema} from "@/lib/validations/profile";

export async function PATCH(request: Request) {
  const auth = await requireApiUser();
  if (auth.error || !auth.user) {
    return auth.error;
  }

  const payload = await request.json();
  const parsed = profileUpdateSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({error: parsed.error.flatten()}, {status: 400});
  }

  const profile = await prisma.profile.update({
    where: {id: auth.user.id},
    data: {
      fullName: parsed.data.fullName,
      phone: parsed.data.phone || null,
      deliveryNotes: parsed.data.deliveryNotes || null,
      email: auth.user.email ?? "",
    },
  });

  return NextResponse.json({id: profile.id});
}
