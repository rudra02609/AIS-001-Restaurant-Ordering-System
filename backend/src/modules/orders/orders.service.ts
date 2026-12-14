import type { OrderType, PaymentMethod, Prisma } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { badRequest, notFound } from "../../lib/errors";
import { orderReference, randomToken } from "../../lib/tokens";
import { getCartRecord } from "../cart/cart.service";
import {
  calculateTotals,
  getPricingSettings,
  priceItems,
  type PriceRequestItem,
} from "../pricing/pricing.service";
import type { CreateOrderInput } from "./orders.schemas";
import { orderInclude, serializeOrder } from "./orders.serializers";

async function resolveOrderItems(input: CreateOrderInput) {
  if (input.items?.length) {
    const items: PriceRequestItem[] = input.items.map((item) => ({ ...item }));
    return { items, cartId: null };
  }
  if (!input.cartToken) throw badRequest("Provide order items or a cart token");
  const cart = await getCartRecord(input.cartToken);
  if (cart.items.length === 0) throw badRequest("Cart is empty");
  const items: PriceRequestItem[] = cart.items.map((item) => ({
    menuItemId: item.menuItemId,
    variantId: item.variantId,
    quantity: item.quantity,
    addOnIds: item.addOns.map((link) => link.addOnId),
    instructions: item.instructions,
  }));
  return { items, cartId: cart.id };
}

function assertOrderTypeEnabled(orderType: OrderType, settings: { deliveryEnabled: boolean; pickupEnabled: boolean }) {
  if (orderType === "DELIVERY" && !settings.deliveryEnabled) {
    throw badRequest("Delivery is currently unavailable");
  }
  if (orderType === "PICKUP" && !settings.pickupEnabled) {
    throw badRequest("Pickup is currently unavailable");
  }
}

export async function createOrder(input: CreateOrderInput) {
  const settings = await getPricingSettings();
  assertOrderTypeEnabled(input.orderType, settings);
  const { items, cartId } = await resolveOrderItems(input);
  const lines = await priceItems(items);
  const totals = calculateTotals(lines, settings, input.orderType);
  const method = input.paymentMethod as PaymentMethod;
  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        reference: orderReference(),
        trackingToken: randomToken(32),
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        orderType: input.orderType,
        deliveryAddress: input.orderType === "DELIVERY" ? input.deliveryAddress : null,
        notes: input.notes,
        subtotal: totals.subtotal,
        taxAmount: totals.taxAmount,
        deliveryFee: totals.deliveryFee,
        total: totals.total,
        currency: totals.currency,
        items: {
          create: lines.map((line) => ({
            menuItemId: line.menuItemId,
            variantId: line.variantId,
            nameSnapshot: line.name,
            variantNameSnapshot: line.variantName,
            unitPrice: line.unitPrice,
            quantity: line.quantity,
            lineTotal: line.lineTotal,
            instructions: line.instructions,
            customizations: {
              create: line.addOns.map((entry) => ({
                addOnId: entry.addOnId,
                nameSnapshot: entry.name,
                price: entry.price,
              })),
            },
          })),
        },
        statusHistory: { create: { status: "PLACED", note: "Order placed" } },
        payments: {
          create: {
            method,
            status: "PENDING",
            amount: totals.total,
            provider: method === "COD" ? "cash" : "sandbox",
            providerRef: method === "SANDBOX_ONLINE" ? randomToken(12) : null,
          },
        },
      } satisfies Prisma.OrderCreateInput,
      include: orderInclude,
    });
    if (cartId) await tx.cartItem.deleteMany({ where: { cartId } });
    return created;
  });
  return serializeOrder(order, { includeTrackingToken: true });
}

export async function trackOrder(trackingToken: string) {
  const order = await prisma.order.findUnique({ where: { trackingToken }, include: orderInclude });
  if (!order) throw notFound("Order not found");
  return serializeOrder(order, { includeTrackingToken: false });
}
