import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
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
    const { rating, reviewText } = await request.json();

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Please provide a rating between 1 and 5 stars" },
        { status: 400 }
      );
    }

    const order = await prisma.serviceOrder.findUnique({ where: { id } });

    if (!order || order.customerId !== session.userId) {
      return NextResponse.json({ error: "Service request not found" }, { status: 404 });
    }

    if (order.status !== "COMPLETED") {
      return NextResponse.json(
        { error: "You can only rate completed service requests" },
        { status: 400 }
      );
    }

    if (order.rating) {
      return NextResponse.json(
        { error: "You have already rated this service" },
        { status: 400 }
      );
    }

    await prisma.serviceOrder.update({
      where: { id },
      data: {
        rating,
        reviewText: reviewText?.trim() || null,
        ratedAt: new Date(),
      },
    });

    revalidatePath("/customer/home");
    revalidatePath("/admin/orders");
    revalidatePath("/");

    return NextResponse.json({
      success: true,
      message: "Thank you for rating your service experience.",
    });
  } catch (error) {
    console.error("order rating error:", error);
    return NextResponse.json({ error: "Failed to submit rating" }, { status: 500 });
  }
}
