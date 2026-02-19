import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {requireApiUser} from "@/lib/api-auth";

const bootstrapSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
});

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.error || !auth.user) {
    return auth.error;
  }

  const payload = await request.json();
  const parsed = bootstrapSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({error: parsed.error.flatten()}, {status: 400});
  }

  const profile = await prisma.profile.upsert({
    where: {id: auth.user.id},
    update: {
      email: parsed.data.email,
      fullName: parsed.data.fullName,
    },
    create: {
      id: auth.user.id,
      email: parsed.data.email,
      fullName: parsed.data.fullName,
      role: "user",
    },
  });

  return NextResponse.json({id: profile.id});
}
