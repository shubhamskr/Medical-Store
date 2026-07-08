import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type TransactionClient = Prisma.TransactionClient;

async function nextSequence(
  tx: TransactionClient,
  kind: "order" | "material" | "support" | "customer" | "worker"
): Promise<{ sequence: number; year?: number; formatted: string }> {
  const year = new Date().getFullYear();

  if (kind === "customer") {
    const row = await tx.customerSequence.findUnique({ where: { id: "nestro" } });
    if (!row) {
      await tx.customerSequence.create({ data: { id: "nestro", lastNumber: 1 } });
      return { sequence: 1, formatted: `${String(1).padStart(2, "0")}/Nestro` };
    }
    const updated = await tx.customerSequence.update({
      where: { id: "nestro" },
      data: { lastNumber: { increment: 1 } },
    });
    return {
      sequence: updated.lastNumber,
      formatted: `${String(updated.lastNumber).padStart(2, "0")}/Nestro`,
    };
  }

  if (kind === "worker") {
    const row = await tx.workerSequence.findUnique({ where: { id: "nestro_worker" } });
    if (!row) {
      await tx.workerSequence.create({ data: { id: "nestro_worker", lastNumber: 1 } });
      return { sequence: 1, formatted: `${String(1).padStart(2, "0")}/Nestro-Pro` };
    }
    const updated = await tx.workerSequence.update({
      where: { id: "nestro_worker" },
      data: { lastNumber: { increment: 1 } },
    });
    return {
      sequence: updated.lastNumber,
      formatted: `${String(updated.lastNumber).padStart(2, "0")}/Nestro-Pro`,
    };
  }

  if (kind === "material") {
    const row = await tx.materialOrderSequence.findUnique({ where: { year } });
    if (!row) {
      await tx.materialOrderSequence.create({ data: { year, lastNumber: 1 } });
      return { sequence: 1, year, formatted: `MAT-1/${year}` };
    }
    const updated = await tx.materialOrderSequence.update({
      where: { year },
      data: { lastNumber: { increment: 1 } },
    });
    return {
      sequence: updated.lastNumber,
      year,
      formatted: `MAT-${updated.lastNumber}/${year}`,
    };
  }

  if (kind === "order") {
    const row = await tx.orderSequence.findUnique({ where: { year } });
    if (!row) {
      await tx.orderSequence.create({ data: { year, lastNumber: 1 } });
      return { sequence: 1, year, formatted: `1/${year}` };
    }
    const updated = await tx.orderSequence.update({
      where: { year },
      data: { lastNumber: { increment: 1 } },
    });
    return {
      sequence: updated.lastNumber,
      year,
      formatted: `${updated.lastNumber}/${year}`,
    };
  }

  const row = await tx.supportSequence.findUnique({ where: { year } });
  if (!row) {
    await tx.supportSequence.create({ data: { year, lastNumber: 1 } });
    return { sequence: 1, year, formatted: `SUP-1/${year}` };
  }
  const updated = await tx.supportSequence.update({
    where: { year },
    data: { lastNumber: { increment: 1 } },
  });
  return {
    sequence: updated.lastNumber,
    year,
    formatted: `SUP-${updated.lastNumber}/${year}`,
  };
}

export async function generateMaterialOrderNumber(tx: TransactionClient = prisma) {
  const { sequence, year, formatted } = await nextSequence(tx, "material");
  return { orderNumber: formatted, orderYear: year!, orderSequence: sequence };
}

export async function generateOrderNumber(tx: TransactionClient = prisma) {
  const { sequence, year, formatted } = await nextSequence(tx, "order");
  return { orderNumber: formatted, orderYear: year!, orderSequence: sequence };
}

export async function generateTicketNumber(tx: TransactionClient = prisma) {
  const { sequence, year, formatted } = await nextSequence(tx, "support");
  return { ticketNumber: formatted, ticketYear: year!, ticketSequence: sequence };
}

export async function generateCustomerNumber(tx: TransactionClient = prisma) {
  const { sequence, formatted } = await nextSequence(tx, "customer");
  return { customerNumber: formatted, customerSequence: sequence };
}

export async function generateWorkerNumber(tx: TransactionClient = prisma) {
  const { sequence, formatted } = await nextSequence(tx, "worker");
  return { workerNumber: formatted, workerSequence: sequence };
}

export function buildAssignmentMessage(serviceName: string, workerName: string) {
  return `Your ${serviceName} service request has been approved. ${workerName} has been assigned as your service professional and will visit you at the scheduled date and time. Please share your site verification OTP with the professional when they arrive.`;
}

/** Generates a random 3-digit OTP (100–999) for on-site verification. */
export function generateOrderOtp(): string {
  return String(Math.floor(Math.random() * 900) + 100);
}

export function verifyOrderOtp(provided: string, expected: string | null | undefined) {
  return Boolean(expected) && provided.trim() === expected;
}

export function buildWorkStartedMessage(workerName: string) {
  const trimmed = workerName?.trim();
  const professional =
    trimmed && trimmed.length > 2 && trimmed.toLowerCase() !== "ok"
      ? trimmed
      : "Your assigned Nestro Expert";
  return `${professional} has verified your presence on site and started the work. Your service is now in progress.`;
}

export function buildWorkCancelledMessage() {
  return "This service request has been cancelled after on-site verification. Please contact support if you need further assistance.";
}

export function buildWorkCompletedMessage(workerName: string) {
  return `Your service has been completed successfully by ${workerName}. Please rate your experience with the assigned professional.`;
}

export function buildCompletionOtpMessage() {
  return "Your assigned professional is working on site. When the work is fully completed, share your completion OTP with our admin team to confirm job closure.";
}

export function buildReplacementRequestMessage() {
  return "Your free replacement request has been received. Our admin team is reviewing it and will assign a new professional shortly — at no additional cost.";
}

export function buildReplacementAssignedMessage(
  serviceName: string,
  newWorkerName: string,
  previousWorkerName: string
) {
  return `Your free replacement for ${serviceName} has been approved. ${previousWorkerName} has been replaced by ${newWorkerName}. A new site verification OTP is available on your dashboard.`;
}

export function buildReplacementDeclinedMessage() {
  return "Your replacement request could not be approved at this time. Please contact our support team for further assistance.";
}

export function parseLocalDateTime(value: string): Date | null {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return null;

  const [, y, m, d, hh, mm] = match.map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0);
}
