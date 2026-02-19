import {XCircle} from "lucide-react";
import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {Button} from "@/components/ui/button";

export default async function CheckoutCancelPage() {
  const t = await getTranslations();

  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-2xl flex-col items-center justify-center gap-4 px-4 text-center">
      <XCircle className="h-14 w-14 text-red-600" />
      <h1 className="text-3xl font-semibold text-zinc-900">Payment cancelled</h1>
      <p className="text-zinc-600">Your cart is preserved. You can retry checkout any time.</p>
      <Button asChild>
        <Link href="/checkout">{t("common.checkout")}</Link>
      </Button>
    </div>
  );
}
