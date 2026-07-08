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
    const { rating } = await request.json();

    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return NextResponse.json(
        { error: "Please provide a rating between 1 and 5 stars" },
        { status: 400 }
      );
    }

    const ticket = await prisma.supportTicket.findUnique({ where: { id } });
    if (!ticket || ticket.customerId !== session.userId) {
      return NextResponse.json({ error: "Support ticket not found" }, { status: 404 });
    }

    if (ticket.status !== "PENDING_RATING") {
      return NextResponse.json(
        { error: "Rating is only required before closing a resolved ticket" },
        { status: 400 }
      );
    }

    const updated = await prisma.supportTicket.update({
      where: { id },
      data: {
        rating: numericRating,
        status: "CLOSED",
        closedAt: new Date(),
      },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });

    return NextResponse.json({
      success: true,
      ticket: updated,
      message: "Thank you for your rating. This support ticket is now closed.",
    });
  } catch (error) {
    console.error("support rating error:", error);
    return NextResponse.json({ error: "Failed to submit rating" }, { status: 500 });
  }
}
