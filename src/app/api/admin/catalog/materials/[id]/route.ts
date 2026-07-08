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
    const { name, description, unitPrice, unit, imageUrl, active } = body;

    if (!name?.trim() || !description?.trim()) {
      return NextResponse.json({ error: "Name and description are required" }, { status: 400 });
    }

    const price = Number(unitPrice);
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json({ error: "Please enter a valid material rate" }, { status: 400 });
    }

    if (!unit?.trim() || !imageUrl?.trim()) {
      return NextResponse.json({ error: "Unit and image URL are required" }, { status: 400 });
    }

    await prisma.constructionMaterial.update({
      where: { id },
      data: {
        name: name.trim(),
        description: description.trim(),
        unitPrice: Math.round(price),
        unit: unit.trim(),
        imageUrl: imageUrl.trim(),
        active: Boolean(active),
      },
    });

    revalidatePath("/admin/catalog");
    revalidatePath("/customer/home");

    return NextResponse.json({ success: true, message: "Construction material updated successfully." });
  } catch (error) {
    console.error("admin material catalog update error:", error);
    return NextResponse.json({ error: "Failed to update construction material" }, { status: 500 });
  }
}
