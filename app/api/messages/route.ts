import {NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import {env} from "@/lib/env";
import {messageInputSchema} from "@/lib/validations/message";

export async function POST(request: Request) {
  const payload = await request.json();
  const parsed = messageInputSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({error: parsed.error.flatten()}, {status: 400});
  }

  const message = await prisma.message.create({
    data: parsed.data,
  });

  if (env.FORMSPREE_ENDPOINT) {
    try {
      await fetch(env.FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: parsed.data.name,
          email: parsed.data.email,
          message: parsed.data.message,
          source: "Lavender Bean Cafe website",
        }),
      });
    } catch (error) {
      console.error("Formspree forwarding failed", error);
    }
  }

  return NextResponse.json({id: message.id}, {status: 201});
}
