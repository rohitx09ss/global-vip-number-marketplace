import { AuditAction, OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function reviewOrder(input: {
  orderId: string; action: "APPROVE" | "REJECT"; actorId?: string | null; reason?: string;
}) {
  return prisma.$transaction(async tx => {
    const order = await tx.order.findUnique({ where: { id: input.orderId } });
    if (!order) throw new Error("ORDER_NOT_FOUND");
    if (order.status !== OrderStatus.PENDING) throw new Error("ORDER_ALREADY_REVIEWED");
    if (input.action === "REJECT" && !input.reason?.trim()) throw new Error("REJECTION_REASON_REQUIRED");
    const status = input.action === "APPROVE" ? OrderStatus.APPROVED : OrderStatus.REJECTED;
    // Conditional update prevents duplicate/replayed decisions under concurrency.
    const updated = await tx.order.updateMany({
      where: { id: input.orderId, status: OrderStatus.PENDING },
      data: { status, rejectionReason: status === OrderStatus.REJECTED ? input.reason!.trim() : null,
        reviewedBy: input.actorId ?? "telegram-admin", reviewedAt: new Date() }
    });
    if (updated.count !== 1) throw new Error("ORDER_ALREADY_REVIEWED");
    await tx.adminAuditLog.create({
      data: { actorId: input.actorId ?? null, action: status === OrderStatus.APPROVED ? AuditAction.PAYMENT_APPROVED : AuditAction.PAYMENT_REJECTED,
        entityType: "Order", entityId: input.orderId, details: { status, reason: input.reason ?? null } as Prisma.InputJsonValue }
    });
    return tx.order.findUniqueOrThrow({ where: { id: input.orderId }, include: { user: true, product: { include: { country: true } } } });
  });
}
