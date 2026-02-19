import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {ResetPasswordForm} from "@/components/forms/reset-password-form";

const copy = {
  ka: {
    title: "პაროლის აღდგენა",
  },
  en: {
    title: "Reset password",
  },
} as const;

export default async function ResetPasswordPage({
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
          <ResetPasswordForm locale={appLocale} />
        </CardContent>
      </Card>
    </div>
  );
}
