import {NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import {requireApiAdmin} from "@/lib/api-auth";
import {categoryInputSchema} from "@/lib/validations/category";
import {revalidateMenuPaths} from "@/lib/revalidate";

export async function GET() {
  const auth = await requireApiAdmin();
  if (auth.error) {
    return auth.error;
  }

  const categories = await prisma.category.findMany({
    orderBy: [{sortOrder: "asc"}, {createdAt: "asc"}],
  });

  return NextResponse.json(categories);
}

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (auth.error) {
    return auth.error;
  }

  const payload = await request.json();
  const parsed = categoryInputSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({error: parsed.error.flatten()}, {status: 400});
  }

  const category = await prisma.category.create({
    data: parsed.data,
  });

  revalidateMenuPaths();

  return NextResponse.json(category, {status: 201});
}
