import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  buildMaterialOrderConfirmedMessage,
  buildMaterialQuoteExpiredMessage,
  isQuoteExpired,
  splitHalfPayment,
} from "@/lib/material-order-utils";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const { id } = await params;
    const { action } = await request.json();

    const order = await prisma.materialOrder.findFirst({
      where: { id, customerId: session.userId },
    });

    if (!order) {
      return NextResponse.json({ error: "Material order not found" }, { status: 404 });
    }

    if (isQuoteExpired(order.quoteDeadlineAt, order.status)) {
      await prisma.materialOrder.update({
        where: { id },
        data: {
          status: "QUOTE_EXPIRED",
          customerMessage: buildMaterialQuoteExpiredMessage(order.materialName, order.orderNumber),
        },
      });
      return NextResponse.json({ error: "This quote request has expired. Please submit a new request." }, { status: 400 });
    }

    if (action === "accept_quote") {
      if (order.status !== "QUOTE_SENT" || !order.quotedTotalPrice) {
        return NextResponse.json({ error: "No official quote is available to accept" }, { status: 400 });
      }

      const { depositAmount, balanceAmount } = splitHalfPayment(order.quotedTotalPrice);

      await prisma.materialOrder.update({
        where: { id },
        data: {
          status: "ORDER_CONFIRMED",
          quoteAcceptedAt: new Date(),
          depositAmount,
          balanceAmount,
          totalPrice: order.quotedTotalPrice,
          customerMessage: buildMaterialOrderConfirmedMessage(
            order.materialName,
            order.orderNumber,
            depositAmount,
            balanceAmount
          ),
        },
      });
    } else if (action === "decline_quote") {
      if (order.status !== "QUOTE_SENT") {
        return NextResponse.json({ error: "No active quote to decline" }, { status: 400 });
      }

      await prisma.materialOrder.update({
        where: { id },
        data: {
          status: "CANCELLED",
          customerMessage: `You declined the official quote for ${order.materialName} (${order.orderNumber}). Contact Nestro support if you need a revised quote.`,
        },
      });
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    revalidatePath("/customer/home");
    revalidatePath("/admin/material-orders");

    return NextResponse.json({ success: true, message: "Material order updated successfully." });
  } catch (error) {
    console.error("customer material order update error:", error);
    return NextResponse.json({ error: "Failed to update material order" }, { status: 500 });
  }
}
