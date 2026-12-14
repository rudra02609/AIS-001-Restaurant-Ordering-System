import { prisma } from "../../db/prisma";
import { badRequest, notFound } from "../../lib/errors";
import { serializePayment } from "../orders/orders.serializers";
import type { ConfirmSandboxInput } from "./payments.schemas";

export async function getSandboxPayment(paymentId: string, trackingToken: string) {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { order: { select: { reference: true, trackingToken: true } } },
  });
  if (!payment || payment.order.trackingToken !== trackingToken) throw notFound("Payment not found");
  return { payment: serializePayment(payment), orderReference: payment.order.reference };
}

export async function confirmSandboxPayment(input: ConfirmSandboxInput) {
  const found = await getSandboxPayment(input.paymentId, input.trackingToken);
  const payment = await prisma.payment.findUnique({ where: { id: input.paymentId } });
  if (!payment) throw notFound("Payment not found");
  if (payment.method !== "SANDBOX_ONLINE") throw badRequest("Not a sandbox online payment");
  if (payment.status !== "PENDING") throw badRequest(`Payment is already ${payment.status}`);
  const status = input.outcome === "SUCCESS" ? "PAID" : "FAILED";
  const updated = await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status,
      failureReason: status === "FAILED" ? input.failureReason ?? "Sandbox payment failed" : null,
    },
  });
  return { ...found, payment: serializePayment(updated) };
}
