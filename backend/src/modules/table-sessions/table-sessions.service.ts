import { prisma } from "../../db/prisma";
import { badRequest, conflict, notFound } from "../../lib/errors";
import { getTableDetail } from "../tables/tables.service";

export async function startSession(tableId: string, adminId: string) {
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "RestaurantTable" WHERE "id" = ${tableId} FOR UPDATE`;
    const table = await tx.restaurantTable.findUnique({
      where: { id: tableId },
      include: {
        sessions: {
          where: { status: { in: ["ACTIVE", "BILL_PENDING"] } },
          select: { id: true },
        },
      },
    });
    if (!table) throw notFound("Table not found");
    if (!table.isActive) throw badRequest("Archived tables cannot start a session");
    if (table.status === "UNAVAILABLE") throw badRequest("This table is currently unavailable");
    if (table.status !== "AVAILABLE" || table.sessions.length > 0) {
      throw conflict("Table already has an active session");
    }
    await tx.tableSession.create({
      data: { tableId, status: "ACTIVE", startedByAdminId: adminId },
    });
    await tx.restaurantTable.update({ where: { id: tableId }, data: { status: "OCCUPIED" } });
  });
  return getTableDetail(tableId);
}

export async function closeSession(sessionId: string, adminId: string) {
  let tableId = "";
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "TableSession" WHERE "id" = ${sessionId} FOR UPDATE`;
    const session = await tx.tableSession.findUnique({
      where: { id: sessionId },
      include: {
        table: true,
        orders: { select: { id: true, status: true, invoiceId: true } },
        invoices: { select: { id: true, status: true } },
      },
    });
    if (!session) throw notFound("Table session not found");
    tableId = session.tableId;
    if (session.status === "CLOSED") throw conflict("Table session is already closed");
    if (session.invoices.some((invoice) => invoice.status === "UNPAID")) {
      throw badRequest("Settle the unpaid bill before closing this table");
    }
    if (session.orders.some((order) => !["COMPLETED", "CANCELLED"].includes(order.status))) {
      throw badRequest("Complete, accept, or reject all pending and active orders before closing this table");
    }
    const paidInvoiceIds = new Set(
      session.invoices.filter((invoice) => invoice.status === "PAID").map((invoice) => invoice.id),
    );
    const billableOrders = session.orders.filter((order) => order.status !== "CANCELLED");
    if (billableOrders.some((order) => !order.invoiceId || !paidInvoiceIds.has(order.invoiceId))) {
      throw badRequest("Generate and settle the bill before closing this table");
    }
    await tx.tableSession.update({
      where: { id: sessionId },
      data: { status: "CLOSED", closedAt: new Date(), closedByAdminId: adminId },
    });
    await tx.restaurantTable.update({
      where: { id: session.tableId },
      data: { status: session.table.isActive ? "AVAILABLE" : "UNAVAILABLE" },
    });
  });
  return getTableDetail(tableId);
}
