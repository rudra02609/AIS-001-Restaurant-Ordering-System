import { Prisma } from "@prisma/client";

export type MoneyInput = number | string | Prisma.Decimal;

export function money(value: MoneyInput): Prisma.Decimal {
  return new Prisma.Decimal(value);
}

export function roundMoney(value: MoneyInput): Prisma.Decimal {
  return money(value).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
}

export function moneyNumber(value: MoneyInput): number {
  return Number(roundMoney(value).toFixed(2));
}

export function percentOf(value: MoneyInput, percent: MoneyInput): Prisma.Decimal {
  return roundMoney(money(value).mul(money(percent)).div(100));
}
