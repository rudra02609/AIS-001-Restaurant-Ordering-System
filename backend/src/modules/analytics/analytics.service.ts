import { prisma } from "../../db/prisma";
import { moneyNumber } from "../../lib/money";
import type { OrderStatus, Prisma } from "@prisma/client";

const PENDING_STATUSES: OrderStatus[] = [
  "PLACED",
  "CONFIRMED",
  "PREPARING",
  "READY_FOR_PICKUP",
  "OUT_FOR_DELIVERY",
];

export async function getOverview() {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const [
    totalOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    ordersToday,
    paid,
    totalItems,
    availableItems,
    totalCategories,
    recent,
  ] = await prisma.$transaction([
    prisma.order.count(),
    prisma.order.count({ where: { status: { in: PENDING_STATUSES } } }),
    prisma.order.count({ where: { status: "COMPLETED" } }),
    prisma.order.count({ where: { status: "CANCELLED" } }),
    prisma.order.count({ where: { createdAt: { gte: startOfDay } } }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: "PAID" } }),
    prisma.menuItem.count(),
    prisma.menuItem.count({ where: { isAvailable: true } }),
    prisma.menuCategory.count({ where: { isActive: true } }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        reference: true,
        customerName: true,
        status: true,
        orderType: true,
        total: true,
        createdAt: true,
      },
    }),
  ]);
  return {
    totalOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    ordersToday,
    recordedRevenue: moneyNumber(paid._sum.amount ?? 0),
    menuStats: {
      totalItems,
      availableItems,
      hiddenItems: totalItems - availableItems,
      totalCategories,
    },
    recentOrders: recent.map((order) => ({
      id: order.id,
      reference: order.reference,
      customerName: order.customerName,
      status: order.status,
      orderType: order.orderType,
      total: moneyNumber(order.total),
      createdAt: order.createdAt,
    })),
  };
}

export async function getPopularItems(limit = 5) {
  const grouped = await prisma.orderItem.groupBy({
    by: ["menuItemId", "nameSnapshot"],
    _sum: { quantity: true, lineTotal: true },
    where: { order: { status: { not: "CANCELLED" } } },
    orderBy: { _sum: { quantity: "desc" } },
    take: limit,
  });
  return grouped.map((entry: {
    menuItemId: string | null;
    nameSnapshot: string;
    _sum: { quantity: number | null; lineTotal: Prisma.Decimal | null };
  }) => ({
    menuItemId: entry.menuItemId,
    name: entry.nameSnapshot,
    quantitySold: entry._sum.quantity ?? 0,
    revenue: moneyNumber(entry._sum.lineTotal ?? 0),
  }));
}
