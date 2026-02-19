import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {prisma} from "@/lib/prisma";
import {requireUser} from "@/lib/auth";
import {formatPrice} from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {Button} from "@/components/ui/button";

export default async function OrdersPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const user = await requireUser(locale);
  const t = await getTranslations();

  const orders = await prisma.order.findMany({
    where: {userId: user.id},
    orderBy: {createdAt: "desc"},
  });

  if (orders.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-violet-200 p-12 text-center text-zinc-500">
        {t("account.emptyOrders")}
      </p>
    );
  }

  return (
    <div className="rounded-xl border border-violet-100 bg-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>{t("common.status")}</TableHead>
            <TableHead>{t("cart.subtotal")}</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>{t("common.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-mono text-xs">{order.id.slice(0, 8)}</TableCell>
              <TableCell>{t(`orderStatus.${order.status}`)}</TableCell>
              <TableCell>{formatPrice(Number(order.totalAmount), locale)}</TableCell>
              <TableCell>{new Intl.DateTimeFormat(locale).format(order.createdAt)}</TableCell>
              <TableCell>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/account/orders/${order.id}`}>{t("account.orderDetails")}</Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

