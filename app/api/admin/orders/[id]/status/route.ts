import {NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import {requireApiAdmin} from "@/lib/api-auth";
import {updateOrderStatusSchema} from "@/lib/validations/order";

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
  const parsed = updateOrderStatusSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({error: parsed.error.flatten()}, {status: 400});
  }

  const order = await prisma.order.update({
    where: {id},
    data: {
      status: parsed.data.status,
    },
  });

  return NextResponse.json(order);
}
