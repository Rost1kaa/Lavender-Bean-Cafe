import {CheckCircle2} from "lucide-react";
import {getTranslations} from "next-intl/server";
import {Link} from "@/i18n/navigation";
import {ClearCartOnMount} from "@/components/cart/clear-cart-on-mount";
import {Button} from "@/components/ui/button";

export default async function CheckoutSuccessPage() {
  const t = await getTranslations();

  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-2xl flex-col items-center justify-center gap-4 px-4 text-center">
      <ClearCartOnMount />
      <CheckCircle2 className="h-14 w-14 text-green-600" />
      <h1 className="text-3xl font-semibold text-zinc-900">Payment successful</h1>
      <p className="text-zinc-600">Your order has been placed and is now being processed.</p>
      <div className="flex gap-2">
        <Button asChild variant="outline">
          <Link href="/menu">{t("common.menu")}</Link>
        </Button>
        <Button asChild>
          <Link href="/account/orders">{t("account.orders")}</Link>
        </Button>
      </div>
    </div>
  );
}
