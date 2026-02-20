import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {GoogleAuthButton} from "@/components/auth/GoogleAuthButton";
import {RegisterForm} from "@/components/forms/register-form";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";

export default async function RegisterPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const t = await getTranslations();
  const resolvedLocale = locale === "en" ? "en" : "ka";
  const dividerText = resolvedLocale === "ka" ? "ან" : "or";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-14">
      <Card>
        <CardHeader>
          <CardTitle>{t("auth.registerTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <GoogleAuthButton locale={resolvedLocale} />

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-violet-100" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-2 text-xs text-zinc-500">{dividerText}</span>
            </div>
          </div>

          <RegisterForm />
          <p className="text-sm text-zinc-600">
            {t("auth.haveAccount")}{" "}
            <Link href="/auth/login" className="text-violet-700">
              {t("common.login")}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

