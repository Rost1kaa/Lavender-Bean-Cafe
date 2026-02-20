import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {GoogleAuthButton} from "@/components/auth/GoogleAuthButton";
import {LoginForm} from "@/components/forms/login-form";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";

export default async function LoginPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const t = await getTranslations();
  const resolvedLocale = locale === "en" ? "en" : "ka";
  const forgotPasswordText =
    resolvedLocale === "ka" ? "დაგავიწყდა პაროლი?" : "Forgot password?";
  const dividerText = resolvedLocale === "ka" ? "ან" : "or";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-14">
      <Card>
        <CardHeader>
          <CardTitle>{t("auth.loginTitle")}</CardTitle>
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

          <LoginForm />
          <div className="text-right">
            <Link href="/auth/reset-password" className="text-sm text-violet-700 hover:underline">
              {forgotPasswordText}
            </Link>
          </div>
          <p className="text-sm text-zinc-600">
            {t("auth.noAccount")}{" "}
            <Link href="/auth/register" className="text-violet-700">
              {t("common.register")}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

