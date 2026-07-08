import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { buildReplacementRequestMessage } from "@/lib/order-utils";
import {
  MAX_FREE_REPLACEMENTS_PER_ORDER,
  REPLACEMENT_ELIGIBLE_STATUSES,
} from "@/lib/constants";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { reason } = await request.json();

    if (!reason?.trim()) {
      return NextResponse.json(
        { error: "Please briefly describe why you need a replacement professional" },
        { status: 400 }
      );
    }

    const order = await prisma.serviceOrder.findUnique({ where: { id } });

    if (!order || order.customerId !== session.userId) {
      return NextResponse.json({ error: "Service request not found" }, { status: 404 });
    }

    if (!REPLACEMENT_ELIGIBLE_STATUSES.includes(order.status as (typeof REPLACEMENT_ELIGIBLE_STATUSES)[number])) {
      return NextResponse.json(
        { error: "Free replacement is only available for active assigned or in-progress services" },
        { status: 400 }
      );
    }

    if (order.replacementRequestedAt) {
      return NextResponse.json(
        { error: "A replacement request is already pending admin review" },
        { status: 400 }
      );
    }

    if (order.replacementCount >= MAX_FREE_REPLACEMENTS_PER_ORDER) {
      return NextResponse.json(
        { error: "The free replacement limit for this service request has already been used" },
        { status: 400 }
      );
    }

    await prisma.serviceOrder.update({
      where: { id },
      data: {
        replacementRequestedAt: new Date(),
        replacementReason: reason.trim(),
        customerMessage: buildReplacementRequestMessage(),
      },
    });

    revalidatePath("/customer/home");
    revalidatePath("/admin/orders");

    return NextResponse.json({
      success: true,
      message: "Your free replacement request has been submitted successfully.",
    });
  } catch (error) {
    console.error("replacement request error:", error);
    return NextResponse.json({ error: "Failed to submit replacement request" }, { status: 500 });
  }
}
