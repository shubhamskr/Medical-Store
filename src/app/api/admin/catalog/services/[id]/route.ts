import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { name, description, basePrice, priceUnit, imageUrl, active } = body;

    if (!name?.trim() || !description?.trim()) {
      return NextResponse.json({ error: "Name and description are required" }, { status: 400 });
    }

    const price = Number(basePrice);
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json({ error: "Please enter a valid service rate" }, { status: 400 });
    }

    await prisma.serviceCatalog.update({
      where: { id },
      data: {
        name: name.trim(),
        description: description.trim(),
        basePrice: Math.round(price),
        priceUnit: priceUnit?.trim() || "starting price per visit",
        imageUrl: imageUrl?.trim() || null,
        active: Boolean(active),
      },
    });

    revalidatePath("/admin/catalog");
    revalidatePath("/customer/home");
    revalidatePath("/");

    return NextResponse.json({ success: true, message: "Service rate updated successfully." });
  } catch (error) {
    console.error("admin service catalog update error:", error);
    return NextResponse.json({ error: "Failed to update service catalog" }, { status: 500 });
  }
}
