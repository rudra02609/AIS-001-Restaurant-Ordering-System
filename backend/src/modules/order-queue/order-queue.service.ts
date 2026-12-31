import type { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { orderInclude, serializeOrder } from "../orders/orders.serializers";
import type { OrderQueueQuery } from "./order-queue.schemas";

const ACTIVE_QUEUE_STATUSES: OrderStatus[] = [
  "PLACED",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "READY_FOR_PICKUP",
  "OUT_FOR_DELIVERY",
];

const READY_GROUP: OrderStatus[] = ["READY", "READY_FOR_PICKUP", "OUT_FOR_DELIVERY"];

export async function listOrderQueue(query: OrderQueueQuery) {
  const where: Prisma.OrderWhereInput = {};
  if (query.orderType) where.orderType = query.orderType;
  if (query.status === "READY") where.status = { in: READY_GROUP };
  else if (query.status) where.status = query.status;
  else where.status = { in: ACTIVE_QUEUE_STATUSES };
  const orders = await prisma.order.findMany({
    where,
    include: orderInclude,
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    take: query.limit,
  });
  return orders.map((order) => serializeOrder(order));
}
