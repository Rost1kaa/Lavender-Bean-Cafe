import {Link} from "@/i18n/navigation";
import {requireUser} from "@/lib/auth";
import {getAccountDashboardData} from "@/lib/account/queries";
import {ProfileForm} from "@/components/account/profile-form";
import {Button} from "@/components/ui/button";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const normalizedLocale = locale === "en" ? "en" : "ka";
  const user = await requireUser(locale);
  const data = await getAccountDashboardData(user);

  const copy =
    normalizedLocale === "en"
      ? {
          title: "Profile settings",
          changeEmail: "Change email",
        }
      : {
          title: "პროფილის მართვა",
          changeEmail: "ელფოსტის შეცვლა",
        };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle>{copy.title}</CardTitle>
          <Button asChild variant="outline" size="sm">
            <Link href="/auth/change-email">{copy.changeEmail}</Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ProfileForm
          locale={normalizedLocale}
          initial={{
            fullName: data.profile.fullName,
            phone: data.profile.phone,
            about: data.profile.about,
            avatarUrl: data.profile.avatarUrl ?? "",
          }}
        />
      </CardContent>
    </Card>
  );
}

