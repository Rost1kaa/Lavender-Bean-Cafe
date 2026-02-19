import {NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import {requireApiAdmin} from "@/lib/api-auth";

export async function PATCH(
  _request: Request,
  {params}: {params: Promise<{id: string}>},
) {
  const auth = await requireApiAdmin();
  if (auth.error) {
    return auth.error;
  }

  const {id} = await params;

  await prisma.message.update({
    where: {id},
    data: {isRead: true},
  });

  return NextResponse.json({ok: true});
}
