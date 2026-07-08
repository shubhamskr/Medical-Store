import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getServiceBySlug } from "@/lib/catalog";
import { generateOrderNumber, parseLocalDateTime } from "@/lib/order-utils";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const { serviceSlug, visitAddress, preferredVisitAt, notes } = await request.json();
    const service = await getServiceBySlug(serviceSlug);

    if (!service) {
      return NextResponse.json({ error: "Invalid service selected" }, { status: 400 });
    }

    if (!visitAddress?.trim()) {
      return NextResponse.json(
        { error: "Visit address is required so the professional knows where to come" },
        { status: 400 }
      );
    }

    if (!preferredVisitAt) {
      return NextResponse.json(
        { error: "Preferred visit date and time is required" },
        { status: 400 }
      );
    }

    const visitDate = parseLocalDateTime(preferredVisitAt);
    if (!visitDate) {
      return NextResponse.json(
        { error: "Please select a valid visit date and time" },
        { status: 400 }
      );
    }

    const minAllowed = Date.now() + 5 * 60 * 1000;
    if (visitDate.getTime() < minAllowed) {
      return NextResponse.json(
        { error: "Please select a visit time at least 5 minutes from now" },
        { status: 400 }
      );
    }

    const customer = await prisma.customer.findUnique({ where: { id: session.userId } });
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    if (customer.status === "PAUSED") {
      return NextResponse.json(
        { error: "Your Nestro account is temporarily paused. You cannot submit new service requests." },
        { status: 403 }
      );
    }

    if (customer.status === "SUSPENDED") {
      return NextResponse.json(
        { error: "Your Nestro account is suspended. Please contact Nestro support." },
        { status: 403 }
      );
    }

    const order = await prisma.$transaction(async (tx) => {
      const { orderNumber, orderYear, orderSequence } = await generateOrderNumber(tx);

      return tx.serviceOrder.create({
        data: {
          orderNumber,
          orderYear,
          orderSequence,
          customerId: customer.id,
          serviceName: service.name,
          serviceSlug: service.slug,
          visitAddress: visitAddress.trim(),
          preferredVisitAt: visitDate,
          notes: notes?.trim() || null,
          status: "PENDING_ADMIN_APPROVAL",
        },
      });
    });

    revalidatePath("/customer/home");
    revalidatePath("/admin/orders");

    return NextResponse.json({
      success: true,
      order,
      message:
        "Your service request has been received successfully. Our team is reviewing it and will update you shortly.",
    });
  } catch (error) {
    console.error("create order error:", error);
    const detail = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        error: "Failed to submit service request",
        ...(process.env.NODE_ENV === "development" ? { detail } : {}),
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const orders = await prisma.serviceOrder.findMany({
      where: { customerId: session.userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("fetch orders error:", error);
    return NextResponse.json({ error: "Failed to fetch service requests" }, { status: 500 });
  }
}
