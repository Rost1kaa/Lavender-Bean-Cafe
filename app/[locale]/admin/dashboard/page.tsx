import {getTranslations} from "next-intl/server";
import {prisma} from "@/lib/prisma";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";

export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const t = await getTranslations();

  const [products, categories, orders, messages, revenue] = await Promise.all([
    prisma.product.count(),
    prisma.category.count(),
    prisma.order.count(),
    prisma.message.count(),
    prisma.order.aggregate({
      _sum: {
        totalAmount: true,
      },
      where: {
        status: "paid",
      },
    }),
  ]);

  const stats = [
    {label: t("admin.totalProducts"), value: products},
    {label: t("admin.totalCategories"), value: categories},
    {label: t("admin.totalOrders"), value: orders},
    {label: t("admin.revenue"), value: new Intl.NumberFormat(locale, {style: "currency", currency: "GEL"}).format(Number(revenue._sum.totalAmount ?? 0))},
    {label: t("admin.messages"), value: messages},
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold text-zinc-900">{t("admin.dashboard")}</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((item) => (
          <Card key={item.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-zinc-500">{item.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold text-violet-700">{item.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

