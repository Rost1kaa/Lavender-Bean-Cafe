import {NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import {requireApiAdmin} from "@/lib/api-auth";
import {productInputSchema} from "@/lib/validations/product";
import {revalidateMenuPaths} from "@/lib/revalidate";

export async function GET() {
  const auth = await requireApiAdmin();
  if (auth.error) {
    return auth.error;
  }

  const products = await prisma.product.findMany({
    orderBy: {createdAt: "desc"},
  });

  return NextResponse.json(products);
}

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error) {
    return auth.error;
  }

  const payload = await request.json();
  const parsed = productInputSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({error: parsed.error.flatten()}, {status: 400});
  }

  const product = await prisma.product.create({
    data: parsed.data,
  });

  revalidateMenuPaths(product.slug);

  return NextResponse.json(product, {status: 201});
}
