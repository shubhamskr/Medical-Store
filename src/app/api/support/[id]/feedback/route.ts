import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { satisfied, followUpMessage } = await request.json();

    const ticket = await prisma.supportTicket.findUnique({ where: { id } });
    if (!ticket || ticket.customerId !== session.userId) {
      return NextResponse.json({ error: "Support ticket not found" }, { status: 404 });
    }

    if (ticket.status !== "AWAITING_CUSTOMER") {
      return NextResponse.json(
        { error: "Feedback can only be submitted after receiving an admin response" },
        { status: 400 }
      );
    }

    if (satisfied === true) {
      const updated = await prisma.supportTicket.update({
        where: { id },
        data: { status: "PENDING_RATING" },
        include: { messages: { orderBy: { createdAt: "asc" } } },
      });

      return NextResponse.json({
        success: true,
        ticket: updated,
        message: "Thank you. Please rate your support experience to close this ticket.",
      });
    }

    if (satisfied === false) {
      if (!followUpMessage?.trim()) {
        return NextResponse.json(
          { error: "Please describe what issue remains so admin can assist further" },
          { status: 400 }
        );
      }

      const updated = await prisma.$transaction(async (tx) => {
        await tx.supportMessage.create({
          data: {
            ticketId: id,
            sender: "CUSTOMER",
            message: followUpMessage.trim(),
          },
        });
        return tx.supportTicket.update({
          where: { id },
          data: { status: "AWAITING_ADMIN" },
          include: { messages: { orderBy: { createdAt: "asc" } } },
        });
      });

      return NextResponse.json({
        success: true,
        ticket: updated,
        message: "Your concern has been sent back to admin for further assistance.",
      });
    }

    return NextResponse.json({ error: "Invalid feedback" }, { status: 400 });
  } catch (error) {
    console.error("support feedback error:", error);
    return NextResponse.json({ error: "Failed to submit feedback" }, { status: 500 });
  }
}
