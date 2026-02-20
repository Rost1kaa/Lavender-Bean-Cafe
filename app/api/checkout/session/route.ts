import {NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import {stripe} from "@/lib/stripe";
import {env} from "@/lib/env";
import {requireApiUser} from "@/lib/api-auth";
import {createCheckoutSchema} from "@/lib/validations/order";

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (auth.error || !auth.user) {
    return auth.error;
  }

  const payload = await request.json();
  const parsed = createCheckoutSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({error: parsed.error.flatten()}, {status: 400});
  }

  const quantityByProductId = new Map(
    parsed.data.items.map((item) => [item.productId, item.quantity]),
  );

  const products = await prisma.product.findMany({
    where: {
      id: {in: parsed.data.items.map((item) => item.productId)},
      isAvailable: true,
    },
  });

  if (products.length !== parsed.data.items.length) {
    return NextResponse.json({error: "Some products are unavailable"}, {status: 400});
  }

  const total = products.reduce((sum: number, product: (typeof products)[number]) => {
    const quantity = quantityByProductId.get(product.id) ?? 1;
    return sum + Number(product.price) * quantity;
  }, 0);

  const order = await prisma.order.create({
    data: {
      userId: auth.user.id,
      status: "pending",
      totalAmount: total,
      currency: "GEL",
      items: {
        create: products.map((product: (typeof products)[number]) => ({
          productId: product.id,
          quantity: quantityByProductId.get(product.id) ?? 1,
          titleSnapshot_ka: product.title_ka,
          titleSnapshot_en: product.title_en,
          priceSnapshot: product.price,
        })),
      },
    },
  });

  const localePrefix = parsed.data.locale === "ka" ? "" : "/en";
  const successUrl = `${env.NEXT_PUBLIC_SITE_URL}${localePrefix}/checkout/success?session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = `${env.NEXT_PUBLIC_SITE_URL}${localePrefix}/checkout/cancel`;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    success_url: successUrl,
    cancel_url: cancelUrl,
    payment_method_types: ["card"],
    metadata: {
      orderId: order.id,
      userId: auth.user.id,
    },
    line_items: products.map((product: (typeof products)[number]) => ({
      quantity: quantityByProductId.get(product.id) ?? 1,
      price_data: {
        currency: "gel",
        unit_amount: Math.round(Number(product.price) * 100),
        product_data: {
          name: parsed.data.locale === "ka" ? product.title_ka : product.title_en,
        },
      },
    })),
  });

  await prisma.order.update({
    where: {id: order.id},
    data: {
      stripeSessionId: session.id,
    },
  });

  return NextResponse.json({url: session.url});
}
