import {notFound} from "next/navigation";
import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {prisma} from "@/lib/prisma";
import {requireUser} from "@/lib/auth";
import {formatPrice} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{locale: string; id: string}>;
}) {
  const {locale, id} = await params;
  const user = await requireUser(locale);
  const t = await getTranslations();

  const order = await prisma.order.findFirst({
    where: {
      id,
      userId: user.id,
    },
    include: {
      items: true,
    },
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <Button asChild variant="ghost" size="sm">
        <Link href="/account/orders">{t("common.back")}</Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{t("account.orderDetails")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-2 text-sm md:grid-cols-3">
            <p>
              <span className="font-medium">ID:</span> {order.id}
            </p>
            <p>
              <span className="font-medium">{t("common.status")}:</span> {t(`orderStatus.${order.status}`)}
            </p>
            <p>
              <span className="font-medium">{t("cart.subtotal")}:</span>{" "}
              {formatPrice(Number(order.totalAmount), locale)}
            </p>
          </div>

          <div className="space-y-2">
            {order.items.map((item: (typeof order.items)[number]) => (
              <div key={item.id} className="flex items-center justify-between rounded-lg border border-violet-100 p-3">
                <div>
                  <p className="font-medium">
                    {locale === "ka" ? item.titleSnapshot_ka : item.titleSnapshot_en}
                  </p>
                  <p className="text-sm text-zinc-500">x{item.quantity}</p>
                </div>
                <p className="font-semibold text-violet-700">
                  {formatPrice(Number(item.priceSnapshot) * item.quantity, locale)}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
