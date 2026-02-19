import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {LoginForm} from "@/components/forms/login-form";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";

export default async function LoginPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const t = await getTranslations();
  const forgotPasswordText =
    locale === "ka" ? "დაგავიწყდა პაროლი?" : "Forgot password?";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-14">
      <Card>
        <CardHeader>
          <CardTitle>{t("auth.loginTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <LoginForm />
          <div className="text-right">
            <Link href="/auth/reset-password" className="text-sm text-violet-700 hover:underline">
              {forgotPasswordText}
            </Link>
          </div>
          <p className="text-sm text-zinc-600">
            {t("auth.noAccount")} <Link href="/auth/register" className="text-violet-700">{t("common.register")}</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
