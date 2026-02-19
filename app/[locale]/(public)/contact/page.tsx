import {Clock3, MapPin, Phone} from "lucide-react";
import {getTranslations} from "next-intl/server";
import {ContactForm} from "@/components/forms/contact-form";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";

export default async function ContactPage() {
  const t = await getTranslations();

  return (
    <div className="mx-auto grid w-full max-w-6xl items-start gap-6 px-4 py-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] md:gap-8 md:px-6">
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold text-zinc-900">{t("contactPage.title")}</h1>
          <p className="text-zinc-600">{t("contactPage.subtitle")}</p>
        </div>

        <Card>
          <CardContent className="grid gap-3 p-6 sm:grid-cols-3">
            <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-4">
              <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white">
                <MapPin className="h-4 w-4 text-violet-600" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">{t("home.addressTitle")}</p>
                <p className="text-sm text-zinc-500">{t("home.addressValue")}</p>
              </div>
            </div>

            <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-4">
              <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white">
                <Phone className="h-4 w-4 text-violet-600" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">{t("home.phoneTitle")}</p>
                <p className="text-sm text-zinc-500">{t("home.phoneValue")}</p>
              </div>
            </div>

            <div className="rounded-xl border border-violet-100 bg-violet-50/50 p-4">
              <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white">
                <Clock3 className="h-4 w-4 text-violet-600" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">{t("home.hoursTitle")}</p>
                <p className="text-sm text-zinc-500">{t("home.hoursValue")}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("home.addressTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-violet-200 bg-gradient-to-br from-violet-50 to-white text-sm text-zinc-500">
              Google Map Embed Placeholder
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="w-full max-w-md self-center justify-self-center">
        <CardHeader>
          <CardTitle>{t("contactPage.title")}</CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <ContactForm />
        </CardContent>
      </Card>
    </div>
  );
}
