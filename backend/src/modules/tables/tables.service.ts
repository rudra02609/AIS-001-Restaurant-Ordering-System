import type { Prisma, TableStatus } from "@prisma/client";
import { prisma } from "../../db/prisma";
import { badRequest, conflict, notFound } from "../../lib/errors";
import {
  serializeTableDetail,
  serializeTableSummary,
  tableDetailInclude,
  tableSummaryInclude,
} from "./tables.serializers";
import type { CreateTableInput, TableQuery, UpdateTableInput } from "./tables.schemas";

const ACTIVE_SESSION_STATUSES = ["ACTIVE", "BILL_PENDING"] as const;

function hasActiveSession(table: { status: TableStatus }) {
  return table.status === "OCCUPIED" || table.status === "BILL_PENDING";
}

async function ensureNumberAvailable(number: string, excludeId?: string) {
  const existing = await prisma.restaurantTable.findUnique({ where: { number } });
  if (existing && existing.id !== excludeId) {
    throw conflict(`Table ${number} already exists`);
  }
}

export async function listTables(query: TableQuery) {
  const where: Prisma.RestaurantTableWhereInput = {};
  if (!query.includeInactive) where.isActive = true;
  if (query.status) where.status = query.status;
  if (query.search) where.number = { contains: query.search, mode: "insensitive" };
  const tables = await prisma.restaurantTable.findMany({
    where,
    include: tableSummaryInclude,
    orderBy: { createdAt: "asc" },
  });
  return tables
    .map(serializeTableSummary)
    .sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }));
}

export async function getTableDetail(id: string) {
  const table = await prisma.restaurantTable.findUnique({ where: { id }, include: tableDetailInclude });
  if (!table) throw notFound("Table not found");
  return serializeTableDetail(table);
}

export async function createTable(input: CreateTableInput) {
  await ensureNumberAvailable(input.number);
  const table = await prisma.restaurantTable.create({
    data: { number: input.number, capacity: input.capacity },
    include: tableSummaryInclude,
  });
  return serializeTableSummary(table);
}

export async function updateTable(id: string, input: UpdateTableInput) {
  const table = await prisma.restaurantTable.findUnique({ where: { id } });
  if (!table) throw notFound("Table not found");
  if (input.number) await ensureNumberAvailable(input.number, id);
  const updated = await prisma.restaurantTable.update({
    where: { id },
    data: input,
    include: tableSummaryInclude,
  });
  return serializeTableSummary(updated);
}

export async function setTableAvailability(id: string, status: "AVAILABLE" | "UNAVAILABLE") {
  const table = await prisma.restaurantTable.findUnique({
    where: { id },
    include: { sessions: { where: { status: { in: [...ACTIVE_SESSION_STATUSES] } }, select: { id: true } } },
  });
  if (!table) throw notFound("Table not found");
  if (status === "UNAVAILABLE" && (table.sessions.length > 0 || hasActiveSession(table))) {
    throw conflict("Close the active table session before marking this table unavailable");
  }
  if (status === "AVAILABLE" && !table.isActive) {
    throw badRequest("Restore the archived table before making it available");
  }
  if (status === "AVAILABLE" && (table.sessions.length > 0 || hasActiveSession(table))) {
    throw conflict("This table already has an active session");
  }
  const updated = await prisma.restaurantTable.update({
    where: { id },
    data: { status },
    include: tableSummaryInclude,
  });
  return serializeTableSummary(updated);
}

export async function archiveTable(id: string) {
  const table = await prisma.restaurantTable.findUnique({
    where: { id },
    include: { sessions: { where: { status: { in: [...ACTIVE_SESSION_STATUSES] } }, select: { id: true } } },
  });
  if (!table) throw notFound("Table not found");
  if (table.sessions.length > 0 || hasActiveSession(table)) {
    throw conflict("Close the active table session before archiving this table");
  }
  const updated = await prisma.restaurantTable.update({
    where: { id },
    data: { isActive: false, status: "UNAVAILABLE" },
    include: tableSummaryInclude,
  });
  return serializeTableSummary(updated);
}

export async function restoreTable(id: string) {
  const table = await prisma.restaurantTable.findUnique({ where: { id } });
  if (!table) throw notFound("Table not found");
  const updated = await prisma.restaurantTable.update({
    where: { id },
    data: { isActive: true, status: "AVAILABLE" },
    include: tableSummaryInclude,
  });
  return serializeTableSummary(updated);
}
