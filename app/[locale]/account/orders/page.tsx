import {getAccountDashboardData} from "@/lib/account/queries";
import {requireUser} from "@/lib/auth";
import {OrdersTable} from "@/components/account/orders-table";

export default async function OrdersPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const normalizedLocale = locale === "en" ? "en" : "ka";
  const user = await requireUser(locale);
  const data = await getAccountDashboardData(user);
  const copy =
    normalizedLocale === "en"
      ? {
          title: "Orders",
          subtitle: "Search, filter, and inspect your complete order history.",
        }
      : {
          title: "შეკვეთები",
          subtitle: "მოძებნე, გაფილტრე და დეტალურად ნახე ყველა შეკვეთა.",
        };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-violet-100 bg-white px-5 py-5 shadow-sm">
        <h2 className="text-2xl font-semibold text-zinc-900">{copy.title}</h2>
        <p className="mt-1 text-sm text-zinc-600">{copy.subtitle}</p>
      </div>

      <OrdersTable orders={data.orders} locale={normalizedLocale} />
    </div>
  );
}
