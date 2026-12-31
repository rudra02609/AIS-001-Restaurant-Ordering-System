import type { Prisma } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { notFound } from "../../lib/errors";
import {
  invoiceDetailInclude,
  invoiceSummaryInclude,
  serializeInvoice,
  serializeInvoiceSummary,
} from "./billing.serializers";
import type { BillingQuery } from "./billing.schemas";

export async function listInvoices(query: BillingQuery) {
  const where: Prisma.InvoiceWhereInput = {};
  if (query.status) where.status = query.status;
  if (query.method) where.payments = { some: { method: query.method } };
  if (query.from || query.to) {
    where.createdAt = {
      ...(query.from ? { gte: query.from } : {}),
      ...(query.to ? { lte: query.to } : {}),
    };
  }
  if (query.search) {
    where.OR = [
      { invoiceNumber: { contains: query.search, mode: "insensitive" } },
      { session: { table: { number: { contains: query.search, mode: "insensitive" } } } },
      { session: { orders: { some: { reference: { contains: query.search, mode: "insensitive" } } } } },
    ];
  }
  const [invoices, total] = await prisma.$transaction([
    prisma.invoice.findMany({
      where,
      include: invoiceSummaryInclude,
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.invoice.count({ where }),
  ]);
  return { invoices: invoices.map(serializeInvoiceSummary), total };
}

export async function getInvoice(id: string) {
  const invoice = await prisma.invoice.findUnique({ where: { id }, include: invoiceDetailInclude });
  if (!invoice) throw notFound("Invoice not found");
  return serializeInvoice(invoice);
}
