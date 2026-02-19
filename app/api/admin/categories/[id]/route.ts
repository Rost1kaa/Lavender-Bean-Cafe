import {NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import {requireApiAdmin} from "@/lib/api-auth";
import {categoryInputSchema} from "@/lib/validations/category";
import {revalidateMenuPaths} from "@/lib/revalidate";

export async function PATCH(
  request: Request,
  {params}: {params: Promise<{id: string}>},
) {
  const auth = await requireApiAdmin();
  if (auth.error) {
    return auth.error;
  }

  const {id} = await params;
  const payload = await request.json();
  const parsed = categoryInputSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({error: parsed.error.flatten()}, {status: 400});
  }

  const category = await prisma.category.update({
    where: {id},
    data: parsed.data,
  });

  revalidateMenuPaths();

  return NextResponse.json(category);
}

export async function DELETE(
  _request: Request,
  {params}: {params: Promise<{id: string}>},
) {
  const auth = await requireApiAdmin();
  if (auth.error) {
    return auth.error;
  }

  const {id} = await params;

  await prisma.category.delete({where: {id}});

  revalidateMenuPaths();

  return NextResponse.json({ok: true});
}
