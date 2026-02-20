import {ArrowRight, ShieldCheck, UserRound} from "lucide-react";
import {Link} from "@/i18n/navigation";
import {requireUser} from "@/lib/auth";
import {getAccountDashboardData} from "@/lib/account/queries";
import {formatPrice} from "@/lib/utils";
import {OrderStatusBadge} from "@/components/account/order-status-badge";
import {StatsCards} from "@/components/account/stats-cards";
import {Button} from "@/components/ui/button";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";

export const dynamic = "force-dynamic";

function getCopy(locale: "ka" | "en") {
  if (locale === "en") {
    return {
      greeting: "Hello",
      subtitle: "Here you can manage orders, status updates, and your profile.",
      motivator: "What should we taste today?",
      goMenu: "Go to menu",
      ordersChip: "Orders",
      spendChip: "Total spend",
      lastOrderChip: "Last order",
      loyaltyChip: "Loyalty points",
      noData: "No data yet",
      tabOrders: "Orders",
      tabProfile: "Profile",
      tabAddresses: "Addresses",
      tabSecurity: "Security",
      recentOrders: "Recent orders",
      viewAllOrders: "View all orders",
      noOrders: "You have not placed an order yet.",
      profileSummary: "Profile quick view",
      email: "Email",
      phone: "Phone",
      about: "About",
      editProfile: "Edit profile",
      changeEmail: "Change email",
      comingSoon: "This section will be available soon.",
    };
  }

  return {
    greeting: "გამარჯობა",
    subtitle: "აქ ნახავ შენს შეკვეთებს, სტატუსს და პროფილის მართვას.",
    motivator: "დღეს რას დავაგემოვნებთ?",
    goMenu: "მენიუში გადასვლა",
    ordersChip: "შეკვეთები",
    spendChip: "დახარჯული თანხა",
    lastOrderChip: "ბოლო შეკვეთა",
    loyaltyChip: "ლოიალობის ქულები",
    noData: "ჯერ არ გვაქვს მონაცემი",
    tabOrders: "შეკვეთები",
    tabProfile: "პროფილი",
    tabAddresses: "მისამართები",
    tabSecurity: "უსაფრთხოება",
    recentOrders: "ბოლო შეკვეთები",
    viewAllOrders: "ყველა შეკვეთის ნახვა",
    noOrders: "შენ ჯერ შეკვეთა არ გაქვს.",
    profileSummary: "პროფილის სწრაფი მიმოხილვა",
    email: "ელფოსტა",
    phone: "ტელეფონი",
    about: "შენს შესახებ",
    editProfile: "პროფილის რედაქტირება",
    changeEmail: "ელფოსტის შეცვლა",
    comingSoon: "ეს სექცია მალე დაემატება.",
  };
}

export default async function AccountDashboardPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const normalizedLocale = locale === "en" ? "en" : "ka";
  const user = await requireUser(locale);
  const data = await getAccountDashboardData(user);
  const copy = getCopy(normalizedLocale);

  const displayName = data.profile.fullName.trim().split(" ")[0] || data.profile.fullName;
  const chips = [
    {
      key: "orders",
      label: copy.ordersChip,
      value: data.metrics.totalOrders.toLocaleString(normalizedLocale),
    },
    {
      key: "spend",
      label: copy.spendChip,
      value: formatPrice(data.metrics.totalSpend, normalizedLocale),
    },
    {
      key: "last-order",
      label: copy.lastOrderChip,
      value: data.metrics.lastOrderDate
        ? new Intl.DateTimeFormat(normalizedLocale, {dateStyle: "medium"}).format(
            new Date(data.metrics.lastOrderDate),
          )
        : copy.noData,
    },
    ...(data.metrics.loyaltyPoints === null
      ? []
      : [
          {
            key: "loyalty",
            label: copy.loyaltyChip,
            value: data.metrics.loyaltyPoints.toLocaleString(normalizedLocale),
          },
        ]),
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-zinc-900 md:text-3xl">
              {copy.greeting}, {displayName} 👋
            </h2>
            <p className="max-w-2xl text-sm text-zinc-600">{copy.subtitle}</p>
            <p className="text-sm font-medium text-violet-700">{copy.motivator}</p>
          </div>

          <Button asChild className="rounded-xl">
            <Link href="/menu" className="inline-flex items-center gap-2">
              {copy.goMenu}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {chips.map((chip) => (
            <div
              key={chip.key}
              className="rounded-full border border-violet-200 bg-violet-50/70 px-3 py-1.5 text-xs text-zinc-700"
            >
              <span className="font-semibold text-violet-700">{chip.label}:</span> {chip.value}
            </div>
          ))}
        </div>
      </section>

      <StatsCards metrics={data.metrics} locale={normalizedLocale} />

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{copy.tabOrders}</CardTitle>
          <CardDescription>{copy.subtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="orders">
            <TabsList className="mb-4 w-full justify-start overflow-x-auto rounded-xl border border-violet-100 bg-violet-50/60 p-1">
              <TabsTrigger value="orders">{copy.tabOrders}</TabsTrigger>
              <TabsTrigger value="profile">{copy.tabProfile}</TabsTrigger>
              <TabsTrigger value="addresses">{copy.tabAddresses}</TabsTrigger>
              <TabsTrigger value="security">{copy.tabSecurity}</TabsTrigger>
            </TabsList>

            <TabsContent value="orders" className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                  {copy.recentOrders}
                </h3>
                <Button asChild variant="outline" size="sm" className="rounded-xl">
                  <Link href="/account/orders">{copy.viewAllOrders}</Link>
                </Button>
              </div>

              {data.orders.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/40 px-4 py-6 text-sm text-zinc-600">
                  {copy.noOrders}
                </p>
              ) : (
                <div className="space-y-2">
                  {data.orders.slice(0, 4).map((order) => (
                    <article
                      key={order.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-100 bg-white px-4 py-3"
                    >
                      <div>
                        <p className="font-mono text-xs font-semibold text-zinc-700">
                          #{order.shortId}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {new Intl.DateTimeFormat(normalizedLocale, {dateStyle: "medium"}).format(
                            new Date(order.createdAt),
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="text-sm font-semibold text-violet-700">
                          {formatPrice(order.totalAmount, normalizedLocale)}
                        </p>
                        <OrderStatusBadge status={order.status} locale={normalizedLocale} />
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="profile" className="space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
                {copy.profileSummary}
              </h3>

              <div className="grid gap-3 rounded-2xl border border-violet-100 bg-violet-50/40 p-4 text-sm text-zinc-700 md:grid-cols-3">
                <p>
                  <span className="font-medium text-zinc-900">{copy.email}:</span> {data.profile.email}
                </p>
                <p>
                  <span className="font-medium text-zinc-900">{copy.phone}:</span>{" "}
                  {data.profile.phone || copy.noData}
                </p>
                <p>
                  <span className="font-medium text-zinc-900">{copy.about}:</span>{" "}
                  {data.profile.about || copy.noData}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button asChild className="rounded-xl">
                  <Link href="/account/profile" className="inline-flex items-center gap-2">
                    <UserRound className="h-4 w-4" />
                    {copy.editProfile}
                  </Link>
                </Button>
                <Button asChild variant="outline" className="rounded-xl">
                  <Link href="/auth/change-email">{copy.changeEmail}</Link>
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="addresses">
              <p className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/30 px-4 py-5 text-sm text-zinc-600">
                {copy.comingSoon}
              </p>
            </TabsContent>

            <TabsContent value="security">
              <p className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/30 px-4 py-5 text-sm text-zinc-600">
                <span className="inline-flex items-center gap-2 font-medium text-zinc-800">
                  <ShieldCheck className="h-4 w-4 text-violet-600" />
                  {copy.comingSoon}
                </span>
              </p>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

