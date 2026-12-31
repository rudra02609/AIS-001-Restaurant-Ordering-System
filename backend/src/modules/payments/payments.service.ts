import { prisma } from "../../db/prisma";
import { badRequest, notFound } from "../../lib/errors";
import { serializePayment } from "../orders/orders.serializers";
import type { ConfirmSandboxInput } from "./payments.schemas";

export async function getSandboxPayment(paymentId: string, trackingToken: string) {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { order: { select: { reference: true, trackingToken: true } } },
  });
  if (!payment || !payment.order || payment.order.trackingToken !== trackingToken) throw notFound("Payment not found");
  return { payment: serializePayment(payment), orderReference: payment.order.reference };
}

export async function confirmSandboxPayment(input: ConfirmSandboxInput) {
  const found = await getSandboxPayment(input.paymentId, input.trackingToken);
  if (found.payment.method !== "SANDBOX_ONLINE") throw badRequest("Not a sandbox online payment");
  if (found.payment.status !== "PENDING") throw badRequest(`Payment is already ${found.payment.status}`);
  const status = input.outcome === "SUCCESS" ? "PAID" : "FAILED";
  const result = await prisma.payment.updateMany({
    where: { id: input.paymentId, status: "PENDING" },
    data: {
      status,
      ...(status === "PAID" ? { paidAt: new Date() } : {}),
      failureReason: status === "FAILED" ? input.failureReason ?? "Sandbox payment failed" : null,
    },
  });
  if (result.count === 0) throw badRequest("Payment is no longer pending");
  const updated = await prisma.payment.findUniqueOrThrow({ where: { id: input.paymentId } });
  return { ...found, payment: serializePayment(updated) };
}
