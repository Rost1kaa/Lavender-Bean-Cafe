import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {RegisterForm} from "@/components/forms/register-form";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";

export default async function RegisterPage() {
  const t = await getTranslations();

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-14">
      <Card>
        <CardHeader>
          <CardTitle>{t("auth.registerTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <RegisterForm />
          <p className="text-sm text-zinc-600">
            {t("auth.haveAccount")} <Link href="/auth/login" className="text-violet-700">{t("common.login")}</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
