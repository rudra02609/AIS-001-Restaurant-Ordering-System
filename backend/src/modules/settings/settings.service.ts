import type { RestaurantSetting } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { notFound } from "../../lib/errors";
import { moneyNumber } from "../../lib/money";
import type { UpdateSettingsInput } from "./settings.schemas";

export function serializeSettings(settings: RestaurantSetting) {
  return {
    name: settings.name,
    description: settings.description,
    logoUrl: settings.logoUrl,
    phone: settings.phone,
    email: settings.email,
    addressLine: settings.addressLine,
    city: settings.city,
    openingHours: settings.openingHours,
    deliveryEnabled: settings.deliveryEnabled,
    pickupEnabled: settings.pickupEnabled,
    taxPercent: moneyNumber(settings.taxPercent),
    deliveryFee: moneyNumber(settings.deliveryFee),
    currency: settings.currency,
    paymentMethods: settings.paymentMethods,
  };
}

export async function getSettings() {
  const settings = await prisma.restaurantSetting.findUnique({ where: { id: 1 } });
  if (!settings) throw notFound("Restaurant settings not found");
  return settings;
}

export async function getPublicSettings() {
  return serializeSettings(await getSettings());
}

export async function updateSettings(input: UpdateSettingsInput) {
  await getSettings();
  const updated = await prisma.restaurantSetting.update({ where: { id: 1 }, data: input });
  return serializeSettings(updated);
}
