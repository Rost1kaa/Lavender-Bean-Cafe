import {getTranslations} from "next-intl/server";
import {prisma} from "@/lib/prisma";
import {formatPrice} from "@/lib/utils";
import {OrderStatusForm} from "@/components/admin/order-status-form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function AdminOrdersPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const t = await getTranslations();

  const orders = await prisma.order.findMany({
    include: {
      user: true,
      items: true,
    },
    orderBy: {createdAt: "desc"},
  });

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold text-zinc-900">{t("admin.orders")}</h1>
      <div className="rounded-xl border border-violet-100 bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Update</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>
                  <p className="font-medium">{order.user.fullName}</p>
                  <p className="text-xs text-zinc-500">{order.user.email}</p>
                </TableCell>
                <TableCell>{t(`orderStatus.${order.status}`)}</TableCell>
                <TableCell>{formatPrice(Number(order.totalAmount), locale)}</TableCell>
                <TableCell>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</TableCell>
                <TableCell>{new Intl.DateTimeFormat(locale).format(order.createdAt)}</TableCell>
                <TableCell>
                  <OrderStatusForm orderId={order.id} current={order.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

