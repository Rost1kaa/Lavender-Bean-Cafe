import {prisma} from "@/lib/prisma";
import {ensureProfileForUser} from "@/lib/auth";

type SessionUser = {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown>;
};

export type AccountOrderStatus = "pending" | "paid" | "preparing" | "delivered" | "cancelled";

export type AccountOrderItemView = {
  id: string;
  productId: string;
  quantity: number;
  title_ka: string;
  title_en: string;
  price: number;
  categoryName_ka: string | null;
  categoryName_en: string | null;
  imageUrl: string | null;
};

export type AccountOrderView = {
  id: string;
  shortId: string;
  status: AccountOrderStatus;
  totalAmount: number;
  currency: string;
  createdAt: string;
  stripeSessionId: string | null;
  invoiceUrl: string | null;
  deliveryNotes: string | null;
  phone: string | null;
  itemsCount: number;
  items: AccountOrderItemView[];
};

export type AccountDashboardMetrics = {
  totalOrders: number;
  totalSpend: number;
  lastOrderDate: string | null;
  lastOrderStatus: AccountOrderStatus | null;
  favoriteCategory_ka: string | null;
  favoriteCategory_en: string | null;
  loyaltyPoints: number | null;
};

export type AccountProfileView = {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  about: string;
  avatarUrl: string | null;
};

export type AccountDashboardData = {
  profile: AccountProfileView;
  metrics: AccountDashboardMetrics;
  orders: AccountOrderView[];
};

function getAvatarUrl(user: SessionUser) {
  const avatar = user.user_metadata?.avatar_url;
  return typeof avatar === "string" && avatar.length > 0 ? avatar : null;
}

export async function getAccountDashboardData(user: SessionUser): Promise<AccountDashboardData> {
  const profile = await ensureProfileForUser(user);

  const orders = await prisma.order.findMany({
    where: {userId: user.id},
    orderBy: {createdAt: "desc"},
    include: {
      items: {
        include: {
          product: {
            select: {
              imageUrls: true,
              category: {
                select: {
                  name_ka: true,
                  name_en: true,
                },
              },
            },
          },
        },
      },
    },
  });

  const totalOrders = orders.length;
  const totalSpend = orders.reduce((sum, order) => sum + Number(order.totalAmount), 0);
  const lastOrder = orders[0] ?? null;

  const categoryCounter = new Map<string, {count: number; name_ka: string; name_en: string}>();
  for (const order of orders) {
    for (const item of order.items) {
      const categoryNameKa = item.product.category?.name_ka;
      const categoryNameEn = item.product.category?.name_en;
      if (!categoryNameKa || !categoryNameEn) {
        continue;
      }

      const key = `${categoryNameKa}__${categoryNameEn}`;
      const existing = categoryCounter.get(key);
      if (existing) {
        existing.count += item.quantity;
      } else {
        categoryCounter.set(key, {
          count: item.quantity,
          name_ka: categoryNameKa,
          name_en: categoryNameEn,
        });
      }
    }
  }

  const favoriteCategory = [...categoryCounter.values()].sort((a, b) => b.count - a.count)[0] ?? null;

  return {
    profile: {
      id: profile.id,
      email: profile.email,
      fullName: profile.fullName,
      phone: profile.phone ?? "",
      about: profile.deliveryNotes ?? "",
      avatarUrl: getAvatarUrl(user),
    },
    metrics: {
      totalOrders,
      totalSpend,
      lastOrderDate: lastOrder ? lastOrder.createdAt.toISOString() : null,
      lastOrderStatus: (lastOrder?.status as AccountOrderStatus | undefined) ?? null,
      favoriteCategory_ka: favoriteCategory?.name_ka ?? null,
      favoriteCategory_en: favoriteCategory?.name_en ?? null,
      loyaltyPoints: totalOrders > 0 ? Math.round(totalSpend) : null,
    },
    orders: orders.map((order) => ({
      id: order.id,
      shortId: order.id.slice(0, 8).toUpperCase(),
      status: order.status as AccountOrderStatus,
      totalAmount: Number(order.totalAmount),
      currency: order.currency,
      createdAt: order.createdAt.toISOString(),
      stripeSessionId: order.stripeSessionId,
      invoiceUrl: null,
      deliveryNotes: profile.deliveryNotes ?? null,
      phone: profile.phone ?? null,
      itemsCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
      items: order.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        title_ka: item.titleSnapshot_ka,
        title_en: item.titleSnapshot_en,
        price: Number(item.priceSnapshot),
        categoryName_ka: item.product.category?.name_ka ?? null,
        categoryName_en: item.product.category?.name_en ?? null,
        imageUrl: item.product.imageUrls[0] ?? null,
      })),
    })),
  };
}
