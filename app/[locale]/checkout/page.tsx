import {getTranslations} from "next-intl/server";
import {requireUser} from "@/lib/auth";
import {CheckoutClient} from "@/components/cart/checkout-client";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  await requireUser(locale);
  const t = await getTranslations();

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10">
      <h1 className="text-3xl font-semibold text-zinc-900">{t("common.checkout")}</h1>
      <CheckoutClient />
    </div>
  );
}

