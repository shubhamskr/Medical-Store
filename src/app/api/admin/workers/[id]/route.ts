import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

type RouteParams = { params: Promise<{ id: string }> };

type WorkerAction = "approve" | "reject" | "pause" | "activate" | "suspend" | "revoke";

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { action } = (await request.json()) as { action?: WorkerAction };

    const worker = await prisma.worker.findUnique({ where: { id } });
    if (!worker) {
      return NextResponse.json({ error: "Professional not found" }, { status: 404 });
    }

    let message = "Professional profile updated successfully.";

    if (action === "approve") {
      if (worker.status !== "PENDING_APPROVAL") {
        return NextResponse.json({ error: "This profile has already been reviewed" }, { status: 400 });
      }
      await prisma.worker.update({
        where: { id },
        data: { status: "APPROVED", approvedAt: new Date() },
      });
      message = "Nestro Expert profile approved successfully.";
    } else if (action === "reject") {
      if (worker.status !== "PENDING_APPROVAL") {
        return NextResponse.json({ error: "This profile has already been reviewed" }, { status: 400 });
      }
      await prisma.worker.update({
        where: { id },
        data: { status: "REJECTED", approvedAt: null },
      });
      message = "Nestro Expert registration has been declined.";
    } else if (action === "pause") {
      if (worker.status !== "APPROVED") {
        return NextResponse.json(
          { error: "Only active Nestro Expert accounts can be paused" },
          { status: 400 }
        );
      }
      await prisma.worker.update({ where: { id }, data: { status: "PAUSED" } });
      message = "Nestro Expert account has been paused.";
    } else if (action === "activate") {
      if (worker.status !== "PAUSED") {
        return NextResponse.json(
          { error: "Only paused Nestro Expert accounts can be reactivated" },
          { status: 400 }
        );
      }
      await prisma.worker.update({
        where: { id },
        data: { status: "APPROVED", approvedAt: worker.approvedAt ?? new Date() },
      });
      message = "Nestro Expert account has been reactivated.";
    } else if (action === "suspend") {
      if (worker.status !== "APPROVED" && worker.status !== "PAUSED") {
        return NextResponse.json(
          { error: "Only active or paused Nestro Expert accounts can be suspended" },
          { status: 400 }
        );
      }
      await prisma.worker.update({ where: { id }, data: { status: "SUSPENDED" } });
      message = "Nestro Expert account has been suspended.";
    } else if (action === "revoke") {
      if (worker.status !== "SUSPENDED") {
        return NextResponse.json(
          { error: "Only suspended Nestro Expert accounts can be restored" },
          { status: 400 }
        );
      }
      await prisma.worker.update({
        where: { id },
        data: { status: "APPROVED", approvedAt: worker.approvedAt ?? new Date() },
      });
      message = "Nestro Expert suspension revoked. The account is active again.";
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    revalidatePath("/admin/workers");
    revalidatePath("/admin/dashboard");
    revalidatePath("/worker/home");
    revalidatePath("/worker/about");

    return NextResponse.json({ success: true, message });
  } catch (error) {
    console.error("admin worker update error:", error);
    return NextResponse.json({ error: "Failed to update professional profile" }, { status: 500 });
  }
}
