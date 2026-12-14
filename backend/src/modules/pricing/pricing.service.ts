import type { Prisma, OrderType } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { badRequest, notFound } from "../../lib/errors";
import { money, moneyNumber, percentOf, roundMoney } from "../../lib/money";

export type PriceRequestItem = {
  menuItemId: string;
  variantId?: string | null;
  quantity: number;
  addOnIds?: string[];
  instructions?: string | null;
};

export type PricedAddOn = { addOnId: string; name: string; price: Prisma.Decimal };
export type PricedLine = {
  menuItemId: string;
  name: string;
  variantId: string | null;
  variantName: string | null;
  basePrice: Prisma.Decimal;
  unitPrice: Prisma.Decimal;
  quantity: number;
  lineTotal: Prisma.Decimal;
  instructions: string | null;
  addOns: PricedAddOn[];
};

export async function priceItems(requestItems: PriceRequestItem[]): Promise<PricedLine[]> {
  const ids = [...new Set(requestItems.map((item) => item.menuItemId))];
  const menuItems = await prisma.menuItem.findMany({
    where: { id: { in: ids } },
    include: { variants: true, addOns: { include: { addOn: true } } },
  });
  const byId = new Map(menuItems.map((item) => [item.id, item]));
  const lines: PricedLine[] = [];
  for (const request of requestItems) {
    const item = byId.get(request.menuItemId);
    if (!item) throw notFound(`Menu item ${request.menuItemId} not found`);
    if (!item.isAvailable) throw badRequest(`${item.name} is currently unavailable`);
    const variant = request.variantId
      ? item.variants.find((entry) => entry.id === request.variantId)
      : item.variants.find((entry) => entry.isDefault);
    if (request.variantId && !variant) throw badRequest(`Invalid variant for ${item.name}`);
    if (variant && !variant.isAvailable) throw badRequest(`${item.name} (${variant.name}) is unavailable`);
    const addOns: PricedAddOn[] = [];
    for (const addOnId of new Set(request.addOnIds ?? [])) {
      const link = item.addOns.find((entry) => entry.addOnId === addOnId);
      if (!link) throw badRequest(`Add-on is not available for ${item.name}`);
      if (!link.addOn.isAvailable) throw badRequest(`Add-on ${link.addOn.name} is unavailable`);
      addOns.push({ addOnId: link.addOn.id, name: link.addOn.name, price: roundMoney(link.addOn.price) });
    }
    const basePrice = roundMoney(money(item.price).add(variant?.priceDelta ?? 0));
    const addOnTotal = addOns.reduce((sum, entry) => sum.add(entry.price), money(0));
    const unitPrice = roundMoney(basePrice.add(addOnTotal));
    lines.push({
      menuItemId: item.id,
      name: item.name,
      variantId: variant?.id ?? null,
      variantName: variant?.name ?? null,
      basePrice,
      unitPrice,
      quantity: request.quantity,
      lineTotal: roundMoney(unitPrice.mul(request.quantity)),
      instructions: request.instructions ?? null,
      addOns,
    });
  }
  return lines;
}

export async function getPricingSettings() {
  const settings = await prisma.restaurantSetting.findUnique({ where: { id: 1 } });
  if (!settings) throw notFound("Restaurant settings are not configured");
  return settings;
}

export function calculateTotals(lines: PricedLine[], settings: { taxPercent: Prisma.Decimal; deliveryFee: Prisma.Decimal; currency: string }, orderType: OrderType) {
  const subtotal = roundMoney(lines.reduce((sum, line) => sum.add(line.lineTotal), money(0)));
  const taxAmount = percentOf(subtotal, settings.taxPercent);
  const deliveryFee = orderType === "DELIVERY" ? roundMoney(settings.deliveryFee) : money(0);
  const total = roundMoney(subtotal.add(taxAmount).add(deliveryFee));
  return {
    subtotal: moneyNumber(subtotal),
    taxAmount: moneyNumber(taxAmount),
    deliveryFee: moneyNumber(deliveryFee),
    total: moneyNumber(total),
    currency: settings.currency,
  };
}

export function serializeLines(lines: PricedLine[]) {
  return lines.map((line) => ({
    menuItemId: line.menuItemId,
    name: line.name,
    variantId: line.variantId,
    variantName: line.variantName,
    basePrice: moneyNumber(line.basePrice),
    unitPrice: moneyNumber(line.unitPrice),
    quantity: line.quantity,
    lineTotal: moneyNumber(line.lineTotal),
    instructions: line.instructions,
    addOns: line.addOns.map((entry) => ({ ...entry, price: moneyNumber(entry.price) })),
  }));
}
