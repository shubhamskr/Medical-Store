import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateTicketNumber } from "@/lib/order-utils";
import {
  OPEN_ORDER_STATUSES,
  SUPPORT_CATEGORIES,
  SUPPORT_CATEGORY_LABELS,
} from "@/lib/constants";
import type { SupportCategory } from "@prisma/client";

const VALID_CATEGORIES = SUPPORT_CATEGORIES.map((c) => c.value);

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const { category, orderId, message } = await request.json();

    if (!category || !VALID_CATEGORIES.includes(category)) {
      return NextResponse.json({ error: "Please select a valid inquiry type" }, { status: 400 });
    }

    if (!message?.trim()) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    let linkedOrder = null;
    let subject = SUPPORT_CATEGORY_LABELS[category];

    if (category === "ORDER_RELATED") {
      if (!orderId) {
        return NextResponse.json(
          { error: "Please select the order related to your inquiry" },
          { status: 400 }
        );
      }

      linkedOrder = await prisma.serviceOrder.findFirst({
        where: {
          id: orderId,
          customerId: session.userId,
          status: { in: [...OPEN_ORDER_STATUSES] },
        },
      });

      if (!linkedOrder) {
        return NextResponse.json(
          { error: "Selected order is invalid or no longer active" },
          { status: 400 }
        );
      }

      subject = `${subject} — ${linkedOrder.orderNumber}`;
    }

    const ticket = await prisma.$transaction(async (tx) => {
      const { ticketNumber, ticketYear, ticketSequence } = await generateTicketNumber(tx);

      const created = await tx.supportTicket.create({
        data: {
          ticketNumber,
          ticketYear,
          ticketSequence,
          customerId: session.userId,
          category: category as SupportCategory,
          subject,
          orderId: linkedOrder?.id ?? null,
          status: "OPEN",
        },
      });

      const initialMessage = linkedOrder
        ? `[Order: ${linkedOrder.orderNumber} — ${linkedOrder.serviceName}]\n\n${message.trim()}`
        : message.trim();

      await tx.supportMessage.create({
        data: {
          ticketId: created.id,
          sender: "CUSTOMER",
          message: initialMessage,
        },
      });

      return created;
    });

    return NextResponse.json({ success: true, ticket });
  } catch (error) {
    console.error("create support ticket error:", error);
    return NextResponse.json({ error: "Failed to create support ticket" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    if (session.role === "ADMIN") {
      const tickets = await prisma.supportTicket.findMany({
        include: {
          customer: true,
          order: true,
          messages: { orderBy: { createdAt: "asc" }, take: 1 },
        },
        orderBy: { updatedAt: "desc" },
      });
      return NextResponse.json({ tickets });
    }

    if (session.role === "CUSTOMER") {
      const tickets = await prisma.supportTicket.findMany({
        where: { customerId: session.userId },
        include: {
          messages: { orderBy: { createdAt: "desc" }, take: 1 },
        },
        orderBy: { updatedAt: "desc" },
      });
      return NextResponse.json({ tickets });
    }

    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  } catch (error) {
    console.error("list support tickets error:", error);
    return NextResponse.json({ error: "Failed to fetch support tickets" }, { status: 500 });
  }
}
