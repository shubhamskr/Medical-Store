import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const { id } = await params;
    const { message } = await request.json();

    if (!message?.trim()) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const ticket = await prisma.supportTicket.findUnique({ where: { id } });
    if (!ticket) {
      return NextResponse.json({ error: "Support ticket not found" }, { status: 404 });
    }

    if (session.role === "ADMIN") {
      if (!["OPEN", "AWAITING_ADMIN"].includes(ticket.status)) {
        return NextResponse.json(
          { error: "This ticket is not awaiting an admin response" },
          { status: 400 }
        );
      }

      const updated = await prisma.$transaction(async (tx) => {
        await tx.supportMessage.create({
          data: { ticketId: id, sender: "ADMIN", message: message.trim() },
        });
        return tx.supportTicket.update({
          where: { id },
          data: { status: "AWAITING_CUSTOMER" },
          include: { messages: { orderBy: { createdAt: "asc" } }, customer: true },
        });
      });

      revalidatePath("/customer/home");
      revalidatePath(`/customer/support/${id}`);
      revalidatePath("/admin/support");

      return NextResponse.json({ success: true, ticket: updated });
    }

    if (session.role === "CUSTOMER") {
      if (ticket.customerId !== session.userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }

      if (ticket.status !== "AWAITING_ADMIN") {
        return NextResponse.json(
          { error: "You can only add a message when the ticket is reopened" },
          { status: 400 }
        );
      }

      const updated = await prisma.$transaction(async (tx) => {
        await tx.supportMessage.create({
          data: { ticketId: id, sender: "CUSTOMER", message: message.trim() },
        });
        return tx.supportTicket.update({
          where: { id },
          data: { status: "OPEN" },
          include: { messages: { orderBy: { createdAt: "asc" } }, customer: true },
        });
      });

      return NextResponse.json({ success: true, ticket: updated });
    }

    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  } catch (error) {
    console.error("support message error:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
