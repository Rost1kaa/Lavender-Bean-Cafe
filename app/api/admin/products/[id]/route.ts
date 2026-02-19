import {NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import {requireApiAdmin} from "@/lib/api-auth";
import {productInputSchema} from "@/lib/validations/product";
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
  const parsed = productInputSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({error: parsed.error.flatten()}, {status: 400});
  }

  const product = await prisma.product.update({
    where: {id},
    data: parsed.data,
  });

  revalidateMenuPaths(product.slug);

  return NextResponse.json(product);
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
  const existing = await prisma.product.findUnique({
    where: {id},
    select: {slug: true},
  });

  await prisma.product.delete({where: {id}});

  if (existing?.slug) {
    revalidateMenuPaths(existing.slug);
  } else {
    revalidateMenuPaths();
  }

  return NextResponse.json({ok: true});
}
