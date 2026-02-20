import {NextResponse} from "next/server";
import {getFilteredProducts, getMenuPriceBounds} from "@/lib/db/catalog";
import {parseMenuFiltersFromSearchParams} from "@/lib/menu-filters";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const priceBounds = await getMenuPriceBounds();
  const filters = parseMenuFiltersFromSearchParams(url.searchParams, priceBounds);
  const result = await getFilteredProducts(filters);

  return NextResponse.json({
    items: result.items.map((item) => ({
      ...item,
      price: Number(item.price),
    })),
    total: result.total,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
    hasMore: result.hasMore,
  });
}
