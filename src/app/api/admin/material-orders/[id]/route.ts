import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateOrderOtp, verifyOrderOtp } from "@/lib/order-utils";
import {
  buildMaterialCompletedMessage,
  buildMaterialDeliveredMessage,
  buildMaterialDepositConfirmedMessage,
  buildMaterialQuoteRejectedMessage,
  buildMaterialQuoteSentMessage,
  isQuoteExpired,
  splitHalfPayment,
} from "@/lib/material-order-utils";
import { buildCustomerOrderUpdateWhatsApp, notifyCustomerWhatsApp } from "@/lib/whatsapp";

type RouteParams = { params: Promise<{ id: string }> };

function revalidateMaterialPaths() {
  revalidatePath("/admin/material-orders");
  revalidatePath("/customer/home");
  revalidatePath("/admin/dashboard");
}

async function pushMaterialCustomerWhatsApp(
  order: {
    orderNumber: string;
    materialName: string;
    customer: { mobile: string; firstName: string };
  },
  customerMessage: string
) {
  await notifyCustomerWhatsApp(
    order.customer.mobile,
    buildCustomerOrderUpdateWhatsApp({
      customerName: order.customer.firstName,
      orderNumber: order.orderNumber,
      orderLabel: order.materialName,
      updateMessage: customerMessage,
    })
  );
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { action, quotedTotalPrice, adminQuoteNotes, otp } = body;

    const order = await prisma.materialOrder.findUnique({
      where: { id },
      include: { customer: true },
    });
    if (!order) {
      return NextResponse.json({ error: "Material order not found" }, { status: 404 });
    }

    if (isQuoteExpired(order.quoteDeadlineAt, order.status)) {
      const expiredMessage = `The quote window for ${order.materialName} (${order.orderNumber}) has expired.`;
      await prisma.materialOrder.update({
        where: { id },
        data: { status: "QUOTE_EXPIRED", customerMessage: expiredMessage },
      });
      return NextResponse.json({ error: "Quote window has expired" }, { status: 400 });
    }

    let customerMessage: string | null = null;

    if (action === "submit_quote") {
      if (order.status !== "QUOTE_REQUESTED") {
        return NextResponse.json({ error: "This quote request is no longer pending" }, { status: 400 });
      }

      const totalPrice = Number(quotedTotalPrice);
      const quoteNotes = String(adminQuoteNotes ?? "").trim();
      if (!Number.isFinite(totalPrice) || totalPrice < 1) {
        return NextResponse.json({ error: "Please enter a valid quote amount" }, { status: 400 });
      }
      if (!quoteNotes) {
        return NextResponse.json(
          { error: "Please enter quote details — quantity, brand, and delivery scope" },
          { status: 400 }
        );
      }

      const { depositAmount, balanceAmount } = splitHalfPayment(totalPrice);
      customerMessage = buildMaterialQuoteSentMessage(
        order.materialName,
        order.orderNumber,
        totalPrice
      );

      await prisma.materialOrder.update({
        where: { id },
        data: {
          status: "QUOTE_SENT",
          quotedUnitPrice: totalPrice,
          quotedTotalPrice: totalPrice,
          adminQuoteNotes: quoteNotes,
          quotedAt: new Date(),
          depositAmount,
          balanceAmount,
          customerMessage,
        },
      });
    } else if (action === "reject") {
      if (!["QUOTE_REQUESTED", "QUOTE_SENT"].includes(order.status)) {
        return NextResponse.json({ error: "This quote request cannot be rejected now" }, { status: 400 });
      }

      customerMessage = buildMaterialQuoteRejectedMessage(order.materialName, order.orderNumber);
      await prisma.materialOrder.update({
        where: { id },
        data: { status: "REJECTED", customerMessage },
      });
    } else if (action === "confirm_deposit") {
      if (order.status !== "ORDER_CONFIRMED") {
        return NextResponse.json(
          { error: "Advance payment can only be confirmed after the customer accepts the quote" },
          { status: 400 }
        );
      }

      customerMessage = buildMaterialDepositConfirmedMessage(order.materialName, order.orderNumber);
      await prisma.materialOrder.update({
        where: { id },
        data: {
          status: "IN_DELIVERY",
          depositPaidAt: new Date(),
          approvedAt: new Date(),
          customerMessage,
        },
      });
    } else if (action === "mark_delivered") {
      if (order.status !== "IN_DELIVERY") {
        return NextResponse.json({ error: "Only in-delivery orders can be marked delivered" }, { status: 400 });
      }

      const deliveryOtp = generateOrderOtp();
      customerMessage = buildMaterialDeliveredMessage(order.materialName, order.orderNumber);
      await prisma.materialOrder.update({
        where: { id },
        data: {
          status: "DELIVERED",
          deliveredAt: new Date(),
          deliveryOtp,
          deliveryOtpGeneratedAt: new Date(),
          customerMessage,
        },
      });
    } else if (action === "verify_delivery_otp") {
      if (order.status !== "DELIVERED") {
        return NextResponse.json(
          { error: "Delivery OTP can only be verified after material is delivered" },
          { status: 400 }
        );
      }

      if (!order.deliveryOtp) {
        return NextResponse.json({ error: "No delivery OTP has been generated for this order" }, { status: 400 });
      }

      if (!verifyOrderOtp(String(otp ?? ""), order.deliveryOtp)) {
        return NextResponse.json(
          { error: "Invalid delivery OTP. Please confirm the code shared by the customer." },
          { status: 400 }
        );
      }

      customerMessage = buildMaterialCompletedMessage(order.materialName, order.orderNumber);
      await prisma.materialOrder.update({
        where: { id },
        data: {
          status: "COMPLETED",
          deliveryOtpVerifiedAt: new Date(),
          deliveryOtp: null,
          customerMessage,
        },
      });
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    if (customerMessage) {
      await pushMaterialCustomerWhatsApp(order, customerMessage);
    }

    revalidateMaterialPaths();

    return NextResponse.json({ success: true, message: "Material order updated successfully." });
  } catch (error) {
    console.error("admin material order update error:", error);
    return NextResponse.json({ error: "Failed to update material order" }, { status: 500 });
  }
}
