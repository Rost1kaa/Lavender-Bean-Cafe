import Image from "next/image";
import {notFound} from "next/navigation";
import {getTranslations} from "next-intl/server";
import {getProductBySlug} from "@/lib/db/catalog";
import {formatPrice} from "@/lib/utils";
import {ProductDetailPurchase} from "@/components/menu/product-detail-purchase";
import {Badge} from "@/components/ui/badge";
import {Card, CardContent} from "@/components/ui/card";

export const revalidate = 300;

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{locale: string; slug: string}>;
}) {
  const {locale, slug} = await params;
  const t = await getTranslations();
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const title = locale === "ka" ? product.title_ka : product.title_en;
  const description = locale === "ka" ? product.description_ka : product.description_en;
  const ingredients = locale === "ka" ? product.ingredients_ka : product.ingredients_en;
  const allergens = locale === "ka" ? product.allergens_ka : product.allergens_en;

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 md:grid-cols-2 md:px-6">
      <div className="space-y-3">
        <div className="relative h-96 overflow-hidden rounded-2xl border border-violet-100">
          <Image
            src={product.imageUrls[0] ?? "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg"}
            alt={title}
            fill
            className="object-cover"
          />
        </div>
        {product.imageUrls.length > 1 ? (
          <div className="grid grid-cols-4 gap-2">
            {product.imageUrls.slice(1).map((url: string) => (
              <div key={url} className="relative h-24 overflow-hidden rounded-lg border border-violet-100">
                <Image src={url} alt={title} fill className="object-cover" />
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <Badge>{product.isAvailable ? t("common.available") : t("common.unavailable")}</Badge>
          <h1 className="text-3xl font-semibold text-zinc-900">{title}</h1>
          <p className="text-lg font-semibold text-violet-700">{formatPrice(Number(product.price), locale)}</p>
          <p className="text-zinc-600">{description}</p>
        </div>

        <ProductDetailPurchase
          product={{
            id: product.id,
            slug: product.slug,
            title_ka: product.title_ka,
            title_en: product.title_en,
            price: Number(product.price),
            imageUrl: product.imageUrls[0] ?? "",
            isAvailable: product.isAvailable,
          }}
        />

        {(ingredients || allergens) && (
          <div className="space-y-4">
            {ingredients ? (
              <Card>
                <CardContent className="space-y-1 p-4">
                  <h2 className="font-medium text-zinc-900">{t("product.ingredients")}</h2>
                  <p className="text-sm text-zinc-600">{ingredients}</p>
                </CardContent>
              </Card>
            ) : null}

            {allergens ? (
              <Card>
                <CardContent className="space-y-1 p-4">
                  <h2 className="font-medium text-zinc-900">{t("product.allergens")}</h2>
                  <p className="text-sm text-zinc-600">{allergens}</p>
                </CardContent>
              </Card>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

