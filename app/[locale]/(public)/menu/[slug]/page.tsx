import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {ArrowLeft} from "lucide-react";
import {Link} from "@/i18n/navigation";
import {getProductBySlug, getRelatedProductsByCategory} from "@/lib/db/catalog";
import {ProductGallery} from "@/components/product/ProductGallery";
import {ProductInfo} from "@/components/product/ProductInfo";
import {RelatedProducts} from "@/components/product/RelatedProducts";
import {Button} from "@/components/ui/button";

export const revalidate = 300;

type RouteParams = {locale: string; slug: string};

function getCopy(locale: string) {
  if (locale === "en") {
    return {
      home: "Home",
      menu: "Menu",
      backToMenu: "Back to menu",
    };
  }

  return {
    home: "მთავარი",
    menu: "მენიუ",
    backToMenu: "მენიუში დაბრუნება",
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const {locale, slug} = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: locale === "en" ? "Product not found | Lavender Bean Cafe" : "პროდუქტი ვერ მოიძებნა | Lavender Bean Cafe",
      description:
        locale === "en"
          ? "The product you are looking for is not available."
          : "თქვენ მიერ მოთხოვნილი პროდუქტი ამ ეტაპზე ხელმისაწვდომი არ არის.",
    };
  }

  const title = locale === "ka" ? product.title_ka : product.title_en;
  const description = locale === "ka" ? product.description_ka : product.description_en;

  return {
    title: `${title} | Lavender Bean Cafe`,
    description,
    openGraph: {
      title: `${title} | Lavender Bean Cafe`,
      description,
      images: product.imageUrls[0] ? [{url: product.imageUrls[0]}] : undefined,
    },
  };
}

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const {locale, slug} = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const copy = getCopy(locale);
  const title = locale === "ka" ? product.title_ka : product.title_en;
  const categoryName = locale === "ka" ? product.category.name_ka : product.category.name_en;
  const relatedProducts = await getRelatedProductsByCategory(product.categoryId, product.id, 3);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 md:px-6 lg:py-10">
      <div className="mb-6 flex flex-col gap-4">
        <nav className="flex flex-wrap items-center gap-2 text-sm text-zinc-500" aria-label="Breadcrumb">
          <Link href="/" className="transition hover:text-violet-700">
            {copy.home}
          </Link>
          <span>/</span>
          <Link href="/menu" className="transition hover:text-violet-700">
            {copy.menu}
          </Link>
          <span>/</span>
          <span>{categoryName}</span>
          <span>/</span>
          <span className="font-medium text-zinc-900">{title}</span>
        </nav>

        <div>
          <Button asChild variant="ghost" className="h-9 rounded-xl px-2 text-zinc-700 hover:text-violet-700">
            <Link href="/menu">
              <ArrowLeft className="mr-1 h-4 w-4" />
              {copy.backToMenu}
            </Link>
          </Button>
        </div>
      </div>

      <section className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <ProductGallery images={product.imageUrls} title={title} locale={locale} />

        <div className="lg:sticky lg:top-24">
          <ProductInfo
            locale={locale}
            product={{
              id: product.id,
              slug: product.slug,
              title_ka: product.title_ka,
              title_en: product.title_en,
              description_ka: product.description_ka,
              description_en: product.description_en,
              allergens_ka: product.allergens_ka,
              allergens_en: product.allergens_en,
              ingredients_ka: product.ingredients_ka,
              ingredients_en: product.ingredients_en,
              isAvailable: product.isAvailable,
              price: Number(product.price),
              imageUrl: product.imageUrls[0] ?? "",
              category: {
                name_ka: product.category.name_ka,
                name_en: product.category.name_en,
              },
            }}
          />
        </div>
      </section>

      <RelatedProducts
        locale={locale}
        products={relatedProducts.map((relatedProduct) => ({
          id: relatedProduct.id,
          slug: relatedProduct.slug,
          title_ka: relatedProduct.title_ka,
          title_en: relatedProduct.title_en,
          description_ka: relatedProduct.description_ka,
          description_en: relatedProduct.description_en,
          price: Number(relatedProduct.price),
          imageUrls: relatedProduct.imageUrls,
          isAvailable: relatedProduct.isAvailable,
        }))}
      />
    </div>
  );
}
