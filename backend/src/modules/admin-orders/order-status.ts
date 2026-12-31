import type { OrderStatus, OrderType } from "@prisma/client";
import { badRequest } from "../../lib/errors";

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PLACED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "READY_FOR_PICKUP", "OUT_FOR_DELIVERY", "CANCELLED"],
  READY: ["COMPLETED"],
  READY_FOR_PICKUP: ["COMPLETED"],
  OUT_FOR_DELIVERY: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function canTransition(current: OrderStatus, next: OrderStatus, orderType: OrderType): boolean {
  if (!TRANSITIONS[current].includes(next)) return false;
  if (next === "READY" && orderType !== "DINE_IN") return false;
  if (next === "READY_FOR_PICKUP" && orderType !== "PICKUP") return false;
  if (next === "OUT_FOR_DELIVERY" && orderType !== "DELIVERY") return false;
  return true;
}

export function assertTransition(current: OrderStatus, next: OrderStatus, orderType: OrderType) {
  if (!canTransition(current, next, orderType)) {
    throw badRequest(`Cannot change order status from ${current} to ${next} for a ${orderType.toLowerCase()} order`);
  }
}
