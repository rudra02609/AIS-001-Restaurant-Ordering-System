import { prisma } from "../../db/prisma";
import { badRequest, conflict, notFound } from "../../lib/errors";
import { roundMoney } from "../../lib/money";
import { getInvoice } from "./billing-query.service";
import type { RecordInvoicePaymentInput } from "./billing.schemas";

export async function recordInvoicePayment(
  invoiceId: string,
  input: RecordInvoicePaymentInput,
  adminId: string,
) {
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "Invoice" WHERE "id" = ${invoiceId} FOR UPDATE`;
    const invoice = await tx.invoice.findUnique({
      where: { id: invoiceId },
      include: { payments: { select: { id: true } } },
    });
    if (!invoice) throw notFound("Invoice not found");
    if (invoice.status === "VOID") throw badRequest("Voided invoices cannot be paid");
    if (invoice.status === "PAID" || invoice.payments.length > 0) {
      throw conflict("Invoice is already paid");
    }
    const amount = roundMoney(input.amount);
    const expected = roundMoney(invoice.total);
    if (!amount.equals(expected)) {
      throw badRequest(`Payment amount must match the outstanding bill of ${expected.toFixed(2)}`);
    }
    const now = new Date();
    const updated = await tx.invoice.updateMany({
      where: { id: invoiceId, status: "UNPAID" },
      data: { status: "PAID", paidAt: now },
    });
    if (updated.count === 0) throw conflict("Invoice is no longer unpaid");
    await tx.payment.create({
      data: {
        invoiceId,
        orderId: null,
        method: input.method,
        status: "PAID",
        amount: invoice.total,
        provider: "manual",
        recordedByAdminId: adminId,
        paidAt: now,
      },
    });
  });
  return getInvoice(invoiceId);
}
