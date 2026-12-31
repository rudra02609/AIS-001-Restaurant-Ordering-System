import { prisma } from "../../db/prisma";
import { badRequest, conflict, notFound } from "../../lib/errors";
import { getInvoice } from "./billing-query.service";
import type { VoidInvoiceInput } from "./billing.schemas";

export async function voidInvoice(invoiceId: string, input: VoidInvoiceInput, adminId: string) {
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "Invoice" WHERE "id" = ${invoiceId} FOR UPDATE`;
    const invoice = await tx.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        payments: { select: { id: true } },
        session: { include: { table: true } },
      },
    });
    if (!invoice) throw notFound("Invoice not found");
    if (invoice.status === "PAID") throw badRequest("Paid invoices cannot be voided");
    if (invoice.status === "VOID") throw conflict("Invoice is already voided");
    if (invoice.payments.length > 0) {
      throw conflict("Invoices with a recorded payment cannot be voided");
    }
    await tx.invoice.update({
      where: { id: invoiceId },
      data: {
        status: "VOID",
        voidedAt: new Date(),
        voidedByAdminId: adminId,
        voidReason: input.reason || "Voided by staff",
      },
    });
    await tx.order.updateMany({ where: { invoiceId }, data: { invoiceId: null } });
    if (invoice.session.status !== "CLOSED") {
      await tx.tableSession.update({
        where: { id: invoice.sessionId },
        data: { status: "ACTIVE" },
      });
      await tx.restaurantTable.update({
        where: { id: invoice.session.tableId },
        data: { status: invoice.session.table.isActive ? "OCCUPIED" : "UNAVAILABLE" },
      });
    }
  });
  return getInvoice(invoiceId);
}
