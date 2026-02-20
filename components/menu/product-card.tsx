import Image from "next/image";
import {Link} from "@/i18n/navigation";
import {formatPrice} from "@/lib/utils";
import {AddToCartButton} from "@/components/cart/add-to-cart-button";
import {Badge} from "@/components/ui/badge";
import {Card, CardContent, CardFooter, CardHeader, CardTitle} from "@/components/ui/card";

type ProductWithCategory = {
  id: string;
  title_ka: string;
  title_en: string;
  description_ka: string;
  description_en: string;
  price: number | string | {toString: () => string};
  slug: string;
  imageUrls: string[];
  isAvailable: boolean;
  category: {
    id: string;
    name_ka: string;
    name_en: string;
    slug: string;
    sortOrder: number;
    createdAt: Date | string;
  };
};

export function ProductCard({
  product,
  locale,
  labels,
}: {
  product: ProductWithCategory;
  locale: string;
  labels: {
    available: string;
    unavailable: string;
  };
}) {
  const title = locale === "ka" ? product.title_ka : product.title_en;
  const description = locale === "ka" ? product.description_ka : product.description_en;

  return (
    <Card className="overflow-hidden">
      <Link href={`/menu/${product.slug}`} className="group block">
        <div className="relative h-56 overflow-hidden">
          <Image
            src={product.imageUrls[0] ?? "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg"}
            alt={title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      </Link>

      <CardHeader className="space-y-3 pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="line-clamp-1 text-lg">{title}</CardTitle>
          <Badge variant={product.isAvailable ? "default" : "destructive"}>
            {product.isAvailable ? labels.available : labels.unavailable}
          </Badge>
        </div>
        <p className="line-clamp-2 text-sm text-zinc-500">{description}</p>
      </CardHeader>

      <CardContent className="pt-0">
        <p className="text-base font-semibold text-violet-700">{formatPrice(Number(product.price), locale)}</p>
      </CardContent>

      <CardFooter className="pt-0">
        <AddToCartButton
          disabled={!product.isAvailable}
          item={{
            productId: product.id,
            slug: product.slug,
            title_ka: product.title_ka,
            title_en: product.title_en,
            price: Number(product.price),
            imageUrl: product.imageUrls[0] ?? "",
          }}
        />
      </CardFooter>
    </Card>
  );
}
