import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createSession, getSession } from "@/lib/auth";

export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { firstName, lastName, address } = await request.json();

    if (!firstName?.trim() || !lastName?.trim() || !address?.trim()) {
      return NextResponse.json(
        { error: "First name, last name, and address are required" },
        { status: 400 }
      );
    }

    const customer = await prisma.customer.update({
      where: { id: session.userId },
      data: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        address: address.trim(),
      },
    });

    await createSession({
      userId: customer.id,
      mobile: customer.mobile,
      role: "CUSTOMER",
      firstName: customer.firstName,
      lastName: customer.lastName,
    });

    revalidatePath("/customer/about");
    revalidatePath("/customer/home");
    revalidatePath("/admin/customers");

    return NextResponse.json({ success: true, customer });
  } catch (error) {
    console.error("update profile error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
