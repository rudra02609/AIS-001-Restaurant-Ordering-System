import { prisma } from "../../db/prisma";
import { moneyNumber } from "../../lib/money";
import type { OrderStatus, Prisma } from "@prisma/client";

const PENDING_STATUSES: OrderStatus[] = [
  "PLACED",
  "CONFIRMED",
  "PREPARING",
  "READY",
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
    totalTables,
    availableTables,
    occupiedTables,
    billPendingTables,
    completedToday,
    todayPaid,
    dineInOrdersToday,
    pickupOrdersToday,
    deliveryOrdersToday,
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
        table: { select: { id: true, number: true } },
      },
    }),
    prisma.restaurantTable.count({ where: { isActive: true } }),
    prisma.restaurantTable.count({ where: { isActive: true, status: "AVAILABLE" } }),
    prisma.restaurantTable.count({ where: { isActive: true, status: "OCCUPIED" } }),
    prisma.restaurantTable.count({ where: { isActive: true, status: "BILL_PENDING" } }),
    prisma.order.count({ where: { status: "COMPLETED", updatedAt: { gte: startOfDay } } }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: {
        status: "PAID",
        OR: [{ paidAt: { gte: startOfDay } }, { paidAt: null, updatedAt: { gte: startOfDay } }],
      },
    }),
    prisma.order.count({ where: { orderType: "DINE_IN", createdAt: { gte: startOfDay } } }),
    prisma.order.count({ where: { orderType: "PICKUP", createdAt: { gte: startOfDay } } }),
    prisma.order.count({ where: { orderType: "DELIVERY", createdAt: { gte: startOfDay } } }),
  ]);
  return {
    totalOrders,
    pendingOrders,
    activeOrders: pendingOrders,
    completedOrders,
    cancelledOrders,
    completedToday,
    ordersToday,
    recordedRevenue: moneyNumber(paid._sum.amount ?? 0),
    todayRevenue: moneyNumber(todayPaid._sum.amount ?? 0),
    totalTables,
    availableTables,
    occupiedTables,
    billPendingTables,
    tableStats: {
      total: totalTables,
      available: availableTables,
      occupied: occupiedTables,
      billPending: billPendingTables,
    },
    orderTypeBreakdown: {
      dineIn: dineInOrdersToday,
      pickup: pickupOrdersToday,
      delivery: deliveryOrdersToday,
    },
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
      table: order.table,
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
