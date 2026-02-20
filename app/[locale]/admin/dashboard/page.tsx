import {DollarSign, FolderTree, MessageSquare, Package, ShoppingBag} from "lucide-react";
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
    {
      label: t("admin.totalProducts"),
      value: products,
      icon: Package,
      accent: "bg-violet-50 text-violet-700",
    },
    {
      label: t("admin.totalCategories"),
      value: categories,
      icon: FolderTree,
      accent: "bg-fuchsia-50 text-fuchsia-700",
    },
    {
      label: t("admin.totalOrders"),
      value: orders,
      icon: ShoppingBag,
      accent: "bg-indigo-50 text-indigo-700",
    },
    {
      label: t("admin.revenue"),
      value: new Intl.NumberFormat(locale, {style: "currency", currency: "GEL"}).format(
        Number(revenue._sum.totalAmount ?? 0),
      ),
      icon: DollarSign,
      accent: "bg-emerald-50 text-emerald-700",
    },
    {
      label: t("admin.messages"),
      value: messages,
      icon: MessageSquare,
      accent: "bg-amber-50 text-amber-700",
    },
  ];

  const copy =
    locale === "en"
      ? {
          title: "Overview",
          subtitle: "A quick snapshot of cafe activity and business health.",
        }
      : {
          title: "მიმოხილვა",
          subtitle: "კაფეს აქტივობისა და ბიზნესის მდგომარეობის მოკლე სურათი.",
        };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold text-zinc-900">{copy.title}</h1>
        <p className="text-sm text-zinc-600">{copy.subtitle}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((item) => (
          <Card key={item.label} className="overflow-hidden border-violet-100 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <CardTitle className="text-sm text-zinc-500">{item.label}</CardTitle>
              <span className={`rounded-xl p-2 ${item.accent}`}>
                <item.icon className="h-4 w-4" />
              </span>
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
