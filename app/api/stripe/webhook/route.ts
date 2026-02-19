import {headers} from "next/headers";
import {NextResponse} from "next/server";
import Stripe from "stripe";
import {prisma} from "@/lib/prisma";
import {stripe} from "@/lib/stripe";
import {env} from "@/lib/env";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = (await headers()).get("stripe-signature");

  if (!signature) {
    return NextResponse.json({error: "Missing signature"}, {status: 400});
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    return NextResponse.json(
      {error: error instanceof Error ? error.message : "Invalid signature"},
      {status: 400},
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status === "paid") {
      const metadataOrderId = session.metadata?.orderId;

      await prisma.order.updateMany({
        where: {
          OR: [
            metadataOrderId ? {id: metadataOrderId} : undefined,
            {stripeSessionId: session.id},
          ].filter(Boolean) as Array<{id: string} | {stripeSessionId: string}>,
        },
        data: {
          status: "paid",
        },
      });
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    await prisma.order.updateMany({
      where: {
        stripeSessionId: session.id,
      },
      data: {
        status: "cancelled",
      },
    });
  }

  return NextResponse.json({received: true});
}
