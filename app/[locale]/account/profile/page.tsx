import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {ensureProfileForUser, requireUser} from "@/lib/auth";
import {ProfileForm} from "@/components/account/profile-form";
import {Button} from "@/components/ui/button";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const user = await requireUser(locale);
  const profile = await ensureProfileForUser(user);
  const t = await getTranslations();

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle>{t("account.profileTitle")}</CardTitle>
          <Button asChild variant="outline" size="sm">
            <Link href="/auth/change-email">
              {locale === "ka" ? "ელფოსტის შეცვლა" : "Change email"}
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ProfileForm
          initial={{
            fullName: profile.fullName,
            phone: profile.phone ?? "",
            deliveryNotes: profile.deliveryNotes ?? "",
          }}
        />
      </CardContent>
    </Card>
  );
}

