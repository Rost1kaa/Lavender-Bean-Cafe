import Image from "next/image";
import {Link} from "@/i18n/navigation";
import {AddToCartButton} from "@/components/cart/add-to-cart-button";
import {Badge} from "@/components/ui/badge";
import {formatPrice} from "@/lib/utils";

type RelatedProductsProps = {
  locale: string;
  products: Array<{
    id: string;
    slug: string;
    title_ka: string;
    title_en: string;
    description_ka: string;
    description_en: string;
    price: number;
    imageUrls: string[];
    isAvailable: boolean;
  }>;
};

const FALLBACK_IMAGE = "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg";

function getCopy(locale: string) {
  if (locale === "en") {
    return {
      title: "You may also like",
      subtitle: "More handcrafted flavors from the same menu section.",
      available: "Available",
      unavailable: "Out of stock",
    };
  }

  return {
    title: "შეიძლება დაგაინტერესოთ",
    subtitle: "ამავე კატეგორიიდან კიდევ რამდენიმე რჩეული პროდუქტი.",
    available: "ხელმისაწვდომია",
    unavailable: "ამოწურულია",
  };
}

export function RelatedProducts({locale, products}: RelatedProductsProps) {
  const copy = getCopy(locale);

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="mt-14 space-y-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold text-zinc-900">{copy.title}</h2>
        <p className="text-sm text-zinc-600">{copy.subtitle}</p>
      </div>

      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
        {products.map((product) => {
          const title = locale === "ka" ? product.title_ka : product.title_en;
          const description = locale === "ka" ? product.description_ka : product.description_en;
          const imageUrl = product.imageUrls[0] ?? FALLBACK_IMAGE;

          return (
            <article
              key={product.id}
              className="group min-w-[270px] max-w-[320px] snap-start overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <Link href={`/menu/${product.slug}`} className="block">
                <div className="relative aspect-[16/10] overflow-hidden bg-violet-50">
                  <Image
                    src={imageUrl}
                    alt={title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 80vw, 320px"
                  />
                </div>
              </Link>

              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="line-clamp-1 text-base font-semibold text-zinc-900">{title}</h3>
                  <Badge variant={product.isAvailable ? "secondary" : "destructive"} className="shrink-0">
                    {product.isAvailable ? copy.available : copy.unavailable}
                  </Badge>
                </div>

                <p className="line-clamp-2 text-sm text-zinc-600">{description}</p>
                <p className="text-base font-semibold text-violet-700">
                  {formatPrice(product.price, locale)}
                </p>

                <AddToCartButton
                  disabled={!product.isAvailable}
                  item={{
                    productId: product.id,
                    slug: product.slug,
                    title_ka: product.title_ka,
                    title_en: product.title_en,
                    price: product.price,
                    imageUrl,
                  }}
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
