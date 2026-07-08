import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getMaterialBySlug } from "@/lib/catalog";
import {
  MATERIAL_QUOTE_WINDOW_MINUTES,
  buildMaterialQuoteRequestedMessage,
  isQuoteExpired,
} from "@/lib/material-order-utils";
import { CEMENT_BRANDS } from "@/lib/constants";
import { generateMaterialOrderNumber } from "@/lib/order-utils";
import { buildMaterialQuoteRequestWhatsApp, notifyAdminWhatsApp } from "@/lib/whatsapp";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const { materialSlug, deliveryAddress, notes, materialBrand } = await request.json();

    const material = await getMaterialBySlug(materialSlug);
    if (!material) {
      return NextResponse.json({ error: "Invalid construction material selected" }, { status: 400 });
    }

    if (!deliveryAddress?.trim()) {
      return NextResponse.json({ error: "Delivery address is required" }, { status: 400 });
    }

    if (!notes?.trim()) {
      return NextResponse.json(
        { error: "Please enter the quantity required (trucks, bags/bori, tons, etc.)" },
        { status: 400 }
      );
    }

    const trimmedBrand = typeof materialBrand === "string" ? materialBrand.trim() : "";
    if (material.slug === "cement") {
      if (!trimmedBrand || !CEMENT_BRANDS.includes(trimmedBrand as (typeof CEMENT_BRANDS)[number])) {
        return NextResponse.json({ error: "Please select a valid cement brand" }, { status: 400 });
      }
    }

    const customer = await prisma.customer.findUnique({ where: { id: session.userId } });
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    if (customer.status === "PAUSED") {
      return NextResponse.json(
        { error: "Your Nestro account is temporarily paused. You cannot request material quotes." },
        { status: 403 }
      );
    }

    if (customer.status === "SUSPENDED") {
      return NextResponse.json(
        { error: "Your Nestro account is suspended. Please contact Nestro support." },
        { status: 403 }
      );
    }

    const now = new Date();
    const quoteDeadlineAt = new Date(now.getTime() + MATERIAL_QUOTE_WINDOW_MINUTES * 60 * 1000);

    const order = await prisma.$transaction(async (tx) => {
      const { orderNumber, orderYear, orderSequence } = await generateMaterialOrderNumber(tx);

      return tx.materialOrder.create({
        data: {
          orderNumber,
          orderYear,
          orderSequence,
          customerId: customer.id,
          materialName: material.name,
          materialSlug: material.slug,
          materialBrand: material.slug === "cement" ? trimmedBrand : null,
          quantity: 1,
          unit: material.unit,
          unitPrice: 0,
          totalPrice: 0,
          deliveryAddress: deliveryAddress.trim(),
          notes: notes.trim(),
          status: "QUOTE_REQUESTED",
          quoteRequestedAt: now,
          quoteDeadlineAt,
          customerMessage: buildMaterialQuoteRequestedMessage(orderNumber, material.name),
        },
      });
    });

    await notifyAdminWhatsApp(
      buildMaterialQuoteRequestWhatsApp({
        orderNumber: order.orderNumber,
        materialName: material.name,
        materialBrand: material.slug === "cement" ? trimmedBrand : null,
        customerName: `${customer.firstName} ${customer.lastName}`,
        customerMobile: customer.mobile,
        deliveryAddress: deliveryAddress.trim(),
        notes: notes.trim(),
      })
    );

    revalidatePath("/customer/home");
    revalidatePath("/admin/material-orders");
    revalidatePath("/admin/dashboard");

    return NextResponse.json({
      success: true,
      order,
      quoteDeadlineAt: quoteDeadlineAt.toISOString(),
      message: `Quote request ${order.orderNumber} submitted. Your official rate quote will arrive within ${MATERIAL_QUOTE_WINDOW_MINUTES} minutes.`,
    });
  } catch (error) {
    console.error("material quote request error:", error);
    return NextResponse.json({ error: "Failed to submit quote request" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const orders = await prisma.materialOrder.findMany({
      where: { customerId: session.userId },
      orderBy: { createdAt: "desc" },
    });

    for (const order of orders) {
      if (isQuoteExpired(order.quoteDeadlineAt, order.status)) {
        await prisma.materialOrder.update({
          where: { id: order.id },
          data: {
            status: "QUOTE_EXPIRED",
            customerMessage: `The quote window for ${order.materialName} (${order.orderNumber}) has expired. Please submit a new quote request.`,
          },
        });
      }
    }

    const refreshed = await prisma.materialOrder.findMany({
      where: { customerId: session.userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ orders: refreshed });
  } catch (error) {
    console.error("material orders fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch material orders" }, { status: 500 });
  }
}
