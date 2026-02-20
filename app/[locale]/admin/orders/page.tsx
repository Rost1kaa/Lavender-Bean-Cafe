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

  const copy =
    locale === "en"
      ? {
          title: "Orders",
          subtitle: "Track order status, customer information, and totals.",
          emptyTitle: "No orders yet",
          emptyDescription: "New orders will appear here as soon as checkout is completed.",
          user: "User",
          status: "Status",
          total: "Total",
          items: "Items",
          created: "Created",
          update: "Update",
        }
      : {
          title: "შეკვეთები",
          subtitle: "აკონტროლეთ შეკვეთის სტატუსი, მომხმარებელი და თანხები.",
          emptyTitle: "შეკვეთები ჯერ არ არის",
          emptyDescription: "ახალი შეკვეთები აქ გამოჩნდება გადახდის დასრულების შემდეგ.",
          user: "მომხმარებელი",
          status: "სტატუსი",
          total: "ჯამი",
          items: "ნივთები",
          created: "თარიღი",
          update: "განახლება",
        };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold text-zinc-900">{copy.title || t("admin.orders")}</h1>
        <p className="text-sm text-zinc-600">{copy.subtitle}</p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/40 px-5 py-12 text-center">
          <h2 className="text-lg font-semibold text-zinc-900">{copy.emptyTitle}</h2>
          <p className="mt-2 text-sm text-zinc-600">{copy.emptyDescription}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-white/95 backdrop-blur">
              <TableRow className="hover:bg-transparent">
                <TableHead>{copy.user}</TableHead>
                <TableHead>{copy.status}</TableHead>
                <TableHead>{copy.total}</TableHead>
                <TableHead>{copy.items}</TableHead>
                <TableHead>{copy.created}</TableHead>
                <TableHead>{copy.update}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id} className="even:bg-violet-50/30">
                  <TableCell>
                    <p className="font-medium">{order.user.fullName}</p>
                    <p className="text-xs text-zinc-500">{order.user.email}</p>
                  </TableCell>
                  <TableCell>{t(`orderStatus.${order.status}`)}</TableCell>
                  <TableCell>{formatPrice(Number(order.totalAmount), locale)}</TableCell>
                  <TableCell>
                    {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                  </TableCell>
                  <TableCell>{new Intl.DateTimeFormat(locale).format(order.createdAt)}</TableCell>
                  <TableCell>
                    <OrderStatusForm orderId={order.id} current={order.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
