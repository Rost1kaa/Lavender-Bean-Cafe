import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {ChangeEmailForm} from "@/components/forms/change-email-form";

const copy = {
  ka: {
    title: "ელფოსტის შეცვლა",
  },
  en: {
    title: "Change email",
  },
} as const;

export default async function ChangeEmailPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const appLocale = locale === "en" ? "en" : "ka";
  const t = copy[appLocale];

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-14">
      <Card>
        <CardHeader>
          <CardTitle>{t.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <ChangeEmailForm locale={appLocale} />
        </CardContent>
      </Card>
    </div>
  );
}
