import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

type RouteParams = { params: Promise<{ id: string }> };

type AccountAction = "pause" | "activate" | "suspend" | "revoke";

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { action } = (await request.json()) as { action?: AccountAction };

    const customer = await prisma.customer.findUnique({ where: { id } });
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    let message = "Customer account updated successfully.";

    if (action === "pause") {
      if (customer.status !== "ACTIVE") {
        return NextResponse.json(
          { error: "Only active customer accounts can be paused" },
          { status: 400 }
        );
      }
      await prisma.customer.update({ where: { id }, data: { status: "PAUSED" } });
      message = "Customer account has been paused.";
    } else if (action === "activate") {
      if (customer.status !== "PAUSED") {
        return NextResponse.json(
          { error: "Only paused customer accounts can be reactivated" },
          { status: 400 }
        );
      }
      await prisma.customer.update({ where: { id }, data: { status: "ACTIVE" } });
      message = "Customer account has been reactivated.";
    } else if (action === "suspend") {
      if (customer.status !== "ACTIVE" && customer.status !== "PAUSED") {
        return NextResponse.json(
          { error: "Only active or paused customer accounts can be suspended" },
          { status: 400 }
        );
      }
      await prisma.customer.update({ where: { id }, data: { status: "SUSPENDED" } });
      message = "Customer account has been suspended.";
    } else if (action === "revoke") {
      if (customer.status !== "SUSPENDED") {
        return NextResponse.json(
          { error: "Only suspended customer accounts can be restored" },
          { status: 400 }
        );
      }
      await prisma.customer.update({ where: { id }, data: { status: "ACTIVE" } });
      message = "Customer account suspension has been revoked. The account is active again.";
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    revalidatePath("/admin/customers");
    revalidatePath("/admin/dashboard");
    revalidatePath("/customer/home");
    revalidatePath("/customer/about");

    return NextResponse.json({ success: true, message });
  } catch (error) {
    console.error("admin customer update error:", error);
    return NextResponse.json({ error: "Failed to update customer account" }, { status: 500 });
  }
}
