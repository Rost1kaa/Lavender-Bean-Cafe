import {ArrowRight, BadgeCheck, Clock3, Coffee, Leaf, MapPin, Phone, Sparkles} from "lucide-react";
import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {getCategories, getFeaturedProducts} from "@/lib/db/catalog";
import {ProductCard} from "@/components/menu/product-card";
import {Button} from "@/components/ui/button";
import {Card, CardContent} from "@/components/ui/card";

type FeaturedProduct = Awaited<ReturnType<typeof getFeaturedProducts>>[number];
type MenuCategory = Awaited<ReturnType<typeof getCategories>>[number];

export default async function HomePage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const t = await getTranslations();
  const featured = await getFeaturedProducts();
  const categories = await getCategories();
  const heroPill =
    locale === "ka" ? "თბილისის ყოველდღიური ყავის რიტუალი" : "Tbilisi's daily coffee ritual";
  const cafePanelTitle = locale === "ka" ? "კაფე დღეს" : "Cafe today";
  const featuredLead =
    locale === "ka"
      ? "ყველაზე მოთხოვნადი სასმელები და დესერტები, რომლებიც სტუმრებს ყოველდღე უყვართ."
      : "Our most-loved drinks and desserts, picked fresh for today's mood.";
  const categoriesLead =
    locale === "ka"
      ? "აირჩიე განწყობა: კლასიკური ყავა, გრილი სასმელები თუ ტკბილი დესერტები."
      : "Pick your mood: classic coffee, chilled drinks, or sweet desserts.";
  const storyCardLead =
    locale === "ka"
      ? "ქალაქის დინამიკაში ვქმნით მშვიდ კუთხეს, სადაც ხარისხიანი ყავა და თბილი სერვისი ერთმანეთს ხვდება."
      : "In the city's fast rhythm, we build a calm corner where quality coffee meets warm service.";
  const contactCta = locale === "ka" ? "დაგვიკავშირდი" : "Contact us";

  const highlights =
    locale === "ka"
      ? [
          {value: "08:00-22:00", label: "ყოველდღე ღია"},
          {value: "15+", label: "გამორჩეული სასმელი"},
          {value: "4.9/5", label: "სტუმრების შეფასება"},
        ]
      : [
          {value: "08:00-22:00", label: "Open daily"},
          {value: "15+", label: "Signature drinks"},
          {value: "4.9/5", label: "Guest rating"},
        ];

  const experienceCards =
    locale === "ka"
      ? [
          {
            icon: BadgeCheck,
            title: "თანმიმდევრული ხარისხი",
            text: "თითოეული ჭიქა მზადდება ზუსტ რეცეპტზე და სწორ ტემპერატურაზე.",
          },
          {
            icon: Leaf,
            title: "სეზონური ინგრედიენტები",
            text: "მუდმივად განახლებადი მენიუ ახალი არომატებით და მსუბუქი დესერტებით.",
          },
          {
            icon: Sparkles,
            title: "მყუდრო ატმოსფერო",
            text: "მეგობრული სივრცე საქმიანი შეხვედრისთვისაც და მშვიდი დასვენებისთვისაც.",
          },
        ]
      : [
          {
            icon: BadgeCheck,
            title: "Consistent quality",
            text: "Every cup is crafted with precise recipes and temperature control.",
          },
          {
            icon: Leaf,
            title: "Seasonal ingredients",
            text: "A rotating menu with fresh flavors and lighter dessert options.",
          },
          {
            icon: Sparkles,
            title: "Cozy atmosphere",
            text: "A friendly space for focused work, meetings, and slow afternoons.",
          },
        ];

  return (
    <div className="relative overflow-hidden pb-20">
      <div className="pointer-events-none absolute -top-16 left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-violet-200/35 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-80 h-72 w-72 rounded-full bg-rose-200/25 blur-3xl" />

      <section className="mx-auto grid w-full max-w-6xl gap-6 px-4 pt-12 md:grid-cols-[1.2fr,0.8fr] md:px-6 md:pt-20">
        <div className="relative overflow-hidden rounded-3xl border border-violet-200 bg-[radial-gradient(circle_at_top_right,_rgba(167,139,250,0.22),_transparent_55%),_linear-gradient(125deg,_#ffffff,_#faf5ff)] p-8 md:p-12">
          <p className="inline-flex rounded-full bg-violet-100 px-3 py-1 text-sm font-medium text-violet-700">
            {heroPill}
          </p>
          <h1 className="mt-5 font-[var(--font-playfair)] text-4xl leading-tight text-zinc-900 md:text-6xl">
            {t("home.heroTitle")}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-zinc-600">{t("home.heroSubtitle")}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/menu" prefetch={false}>{t("home.ctaMenu")}</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/checkout" className="gap-2">
                {t("home.ctaOrder")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {highlights.map((item) => (
              <div key={item.label} className="rounded-xl border border-violet-200/80 bg-white/80 p-3 backdrop-blur">
                <p className="text-lg font-semibold text-zinc-900">{item.value}</p>
                <p className="text-sm text-zinc-600">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <Card className="relative overflow-hidden border-violet-200 bg-white/90">
          <div className="absolute -left-10 top-0 h-28 w-28 rounded-full bg-violet-100/80 blur-2xl" />
          <CardContent className="relative space-y-5 p-6 md:p-7">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-violet-100 p-2 text-violet-700">
                <Coffee className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-zinc-900">{cafePanelTitle}</h2>
            </div>

            <div className="space-y-4 text-zinc-700">
              <div className="flex items-start gap-3 rounded-xl border border-violet-100 p-3">
                <Clock3 className="mt-0.5 h-4 w-4 text-violet-600" />
                <div>
                  <p className="font-medium">{t("home.hoursTitle")}</p>
                  <p className="text-sm text-zinc-500">{t("home.hoursValue")}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-violet-100 p-3">
                <MapPin className="mt-0.5 h-4 w-4 text-violet-600" />
                <div>
                  <p className="font-medium">{t("home.addressTitle")}</p>
                  <p className="text-sm text-zinc-500">{t("home.addressValue")}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-violet-100 p-3">
                <Phone className="mt-0.5 h-4 w-4 text-violet-600" />
                <div>
                  <p className="font-medium">{t("home.phoneTitle")}</p>
                  <p className="text-sm text-zinc-500">{t("home.phoneValue")}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="mx-auto mt-16 w-full max-w-6xl space-y-6 px-4 md:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-zinc-900">{t("home.featured")}</h2>
            <p className="max-w-xl text-zinc-600">{featuredLead}</p>
          </div>
          <Button variant="ghost" asChild>
            <Link href="/menu" prefetch={false}>{t("common.menu")}</Link>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((product: FeaturedProduct) => (
            <ProductCard
              key={product.id}
              product={product}
              locale={locale}
              labels={{
                available: t("common.available"),
                unavailable: t("common.unavailable"),
              }}
            />
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 w-full max-w-6xl space-y-6 px-4 md:px-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-zinc-900">{t("home.categories")}</h2>
          <p className="max-w-xl text-zinc-600">{categoriesLead}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category: MenuCategory, index: number) => (
            <Link
              key={category.id}
              href={`/menu?categories=${category.slug}`}
              prefetch={false}
              className="group animate-fade-up rounded-2xl border border-violet-200 bg-gradient-to-br from-white to-violet-50 p-5 transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md"
              style={{animationDelay: `${index * 80}ms`}}
            >
              <p className="text-lg font-semibold text-zinc-900 group-hover:text-violet-700">
                {locale === "ka" ? category.name_ka : category.name_en}
              </p>
              <p className="mt-1 text-sm text-zinc-500">{category.slug}</p>
              <div className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-violet-700">
                <span>{t("common.menu")}</span>
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 w-full max-w-6xl space-y-6 px-4 md:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {experienceCards.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="border-violet-200/80 bg-white/85">
                <CardContent className="space-y-3 p-5">
                  <div className="inline-flex rounded-full bg-violet-100 p-2 text-violet-700">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-lg font-semibold text-zinc-900">{item.title}</h3>
                  <p className="text-sm text-zinc-600">{item.text}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mx-auto mt-16 grid w-full max-w-6xl gap-6 px-4 md:grid-cols-2 md:px-6">
        <Card>
          <CardContent className="space-y-3 p-6">
            <h3 className="text-xl font-semibold text-zinc-900">{t("home.aboutTitle")}</h3>
            <p className="text-zinc-600">{t("home.aboutText")}</p>
            <p className="text-sm text-zinc-500">{storyCardLead}</p>
          </CardContent>
        </Card>

        <Card className="border-violet-200 bg-gradient-to-br from-white to-violet-50/60">
          <CardContent className="space-y-4 p-6 text-zinc-700">
            <div className="flex items-start gap-3">
              <Clock3 className="mt-0.5 h-4 w-4 text-violet-600" />
              <div>
                <p className="font-medium">{t("home.hoursTitle")}</p>
                <p className="text-sm text-zinc-500">{t("home.hoursValue")}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-violet-600" />
              <div>
                <p className="font-medium">{t("home.addressTitle")}</p>
                <p className="text-sm text-zinc-500">{t("home.addressValue")}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-violet-600" />
              <div>
                <p className="font-medium">{t("home.phoneTitle")}</p>
                <p className="text-sm text-zinc-500">{t("home.phoneValue")}</p>
              </div>
            </div>
            <Button asChild className="mt-2 w-full sm:w-auto">
              <Link href="/contact">{contactCta}</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
