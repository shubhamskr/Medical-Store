import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  buildAssignmentMessage,
  buildReplacementAssignedMessage,
  buildReplacementDeclinedMessage,
  buildWorkCancelledMessage,
  buildWorkCompletedMessage,
  buildCompletionOtpMessage,
  buildWorkStartedMessage,
  generateOrderOtp,
} from "@/lib/order-utils";
import { buildCustomerOrderUpdateWhatsApp, notifyCustomerWhatsApp } from "@/lib/whatsapp";

type RouteParams = { params: Promise<{ id: string }> };

function revalidateOrderPaths() {
  revalidatePath("/customer/home");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/dashboard");
}

function verifyOtp(provided: string, expected: string | null | undefined) {
  return expected && provided.trim() === expected;
}

async function pushServiceCustomerWhatsApp(
  order: {
    orderNumber: string;
    serviceName: string;
    customer: { mobile: string; firstName: string };
  },
  customerMessage: string
) {
  await notifyCustomerWhatsApp(
    order.customer.mobile,
    buildCustomerOrderUpdateWhatsApp({
      customerName: order.customer.firstName,
      orderNumber: order.orderNumber,
      orderLabel: order.serviceName,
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
    const { action, assignedWorkerName, otp } = body;

    const order = await prisma.serviceOrder.findUnique({
      where: { id },
      include: { customer: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Service request not found" }, { status: 404 });
    }

    if (action === "approve") {
      if (order.status !== "PENDING_ADMIN_APPROVAL") {
        return NextResponse.json(
          { error: "This request has already been reviewed" },
          { status: 400 }
        );
      }

      if (!assignedWorkerName?.trim()) {
        return NextResponse.json(
          { error: "Please enter the assigned professional's name" },
          { status: 400 }
        );
      }

      const workerName = assignedWorkerName.trim();
      const visitOtp = generateOrderOtp();
      const assignmentMessage = buildAssignmentMessage(order.serviceName, workerName);

      const updated = await prisma.serviceOrder.update({
        where: { id },
        data: {
          status: "WORKER_ASSIGNED",
          assignedWorkerName: workerName,
          customerMessage: assignmentMessage,
          approvedAt: new Date(),
          visitOtp,
          visitOtpGeneratedAt: new Date(),
        },
      });

      await pushServiceCustomerWhatsApp(order, assignmentMessage);
      revalidateOrderPaths();

      return NextResponse.json({
        success: true,
        order: updated,
        message: "Professional assigned. Site verification OTP has been sent to the customer.",
      });
    }

    if (action === "reject") {
      if (order.status !== "PENDING_ADMIN_APPROVAL") {
        return NextResponse.json(
          { error: "This request has already been reviewed" },
          { status: 400 }
        );
      }

      const rejectionMessage =
        "We regret to inform you that your service request could not be approved at this time. Please contact support for assistance.";

      const updated = await prisma.serviceOrder.update({
        where: { id },
        data: {
          status: "REJECTED",
          customerMessage: rejectionMessage,
        },
      });

      await pushServiceCustomerWhatsApp(order, rejectionMessage);
      revalidateOrderPaths();

      return NextResponse.json({
        success: true,
        order: updated,
        message: "Service request declined.",
      });
    }

    if (action === "regenerate_visit_otp") {
      if (order.status !== "WORKER_ASSIGNED") {
        return NextResponse.json(
          { error: "Visit OTP can only be generated for assigned orders" },
          { status: 400 }
        );
      }

      const visitOtp = generateOrderOtp();
      const updated = await prisma.serviceOrder.update({
        where: { id },
        data: { visitOtp, visitOtpGeneratedAt: new Date() },
      });

      revalidateOrderPaths();

      return NextResponse.json({
        success: true,
        order: updated,
        message: "New site verification OTP sent to customer.",
      });
    }

    if (action === "start_work") {
      if (order.status !== "WORKER_ASSIGNED") {
        return NextResponse.json(
          { error: "This order is not awaiting site verification" },
          { status: 400 }
        );
      }

      if (!verifyOtp(String(otp ?? ""), order.visitOtp)) {
        return NextResponse.json(
          { error: "Invalid site verification OTP. Please confirm with the customer." },
          { status: 400 }
        );
      }

      const workerName = order.assignedWorkerName ?? "Your assigned professional";
      const startedMessage = buildWorkStartedMessage(workerName);
      const completionOtp = generateOrderOtp();
      const updated = await prisma.serviceOrder.update({
        where: { id },
        data: {
          status: "IN_PROGRESS",
          visitOtpVerifiedAt: new Date(),
          visitOtp: null,
          customerMessage: startedMessage,
          completionOtp,
          completionOtpGeneratedAt: new Date(),
        },
      });

      await pushServiceCustomerWhatsApp(order, startedMessage);
      revalidateOrderPaths();

      return NextResponse.json({
        success: true,
        order: updated,
        message: "Site verified. Work marked as in progress.",
      });
    }

    if (action === "cancel_visit") {
      if (order.status !== "WORKER_ASSIGNED") {
        return NextResponse.json(
          { error: "This order is not awaiting site verification" },
          { status: 400 }
        );
      }

      if (!verifyOtp(String(otp ?? ""), order.visitOtp)) {
        return NextResponse.json(
          { error: "Invalid site verification OTP. Please confirm with the customer." },
          { status: 400 }
        );
      }

      const cancelledMessage = buildWorkCancelledMessage();
      const updated = await prisma.serviceOrder.update({
        where: { id },
        data: {
          status: "CANCELLED",
          visitOtpVerifiedAt: new Date(),
          visitOtp: null,
          cancelledAt: new Date(),
          customerMessage: cancelledMessage,
        },
      });

      await pushServiceCustomerWhatsApp(order, cancelledMessage);
      revalidateOrderPaths();

      return NextResponse.json({
        success: true,
        order: updated,
        message: "Order cancelled after site verification.",
      });
    }

    if (action === "generate_completion_otp") {
      if (order.status !== "IN_PROGRESS") {
        return NextResponse.json(
          { error: "Completion OTP can only be generated for in-progress orders" },
          { status: 400 }
        );
      }

      const completionOtp = generateOrderOtp();
      const completionMessage = buildCompletionOtpMessage();
      const updated = await prisma.serviceOrder.update({
        where: { id },
        data: {
          completionOtp,
          completionOtpGeneratedAt: new Date(),
          customerMessage: completionMessage,
        },
      });

      await pushServiceCustomerWhatsApp(order, completionMessage);
      revalidateOrderPaths();

      return NextResponse.json({
        success: true,
        order: updated,
        message: "Completion OTP generated and sent to customer.",
      });
    }

    if (action === "complete_work") {
      if (order.status !== "IN_PROGRESS") {
        return NextResponse.json(
          { error: "This order is not in progress" },
          { status: 400 }
        );
      }

      if (!order.completionOtp) {
        const completionOtp = generateOrderOtp();
        await prisma.serviceOrder.update({
          where: { id },
          data: {
            completionOtp,
            completionOtpGeneratedAt: new Date(),
          },
        });
        order.completionOtp = completionOtp;
      }

      if (!verifyOtp(String(otp ?? ""), order.completionOtp)) {
        return NextResponse.json(
          { error: "Invalid completion OTP. Please confirm with the customer." },
          { status: 400 }
        );
      }

      const workerName = order.assignedWorkerName ?? "Your assigned professional";
      const completedMessage = buildWorkCompletedMessage(workerName);
      const updated = await prisma.serviceOrder.update({
        where: { id },
        data: {
          status: "COMPLETED",
          completionOtpVerifiedAt: new Date(),
          completionOtp: null,
          completedAt: new Date(),
          customerMessage: completedMessage,
        },
      });

      await pushServiceCustomerWhatsApp(order, completedMessage);
      revalidateOrderPaths();

      return NextResponse.json({
        success: true,
        order: updated,
        message: "Work completed successfully. Customer can now rate the professional.",
      });
    }

    if (action === "assign_replacement") {
      if (!order.replacementRequestedAt) {
        return NextResponse.json(
          { error: "No pending replacement request for this order" },
          { status: 400 }
        );
      }

      if (!assignedWorkerName?.trim()) {
        return NextResponse.json(
          { error: "Please enter the replacement professional's name" },
          { status: 400 }
        );
      }

      const previousWorker = order.assignedWorkerName ?? "Previous professional";
      const newWorker = assignedWorkerName.trim();
      const visitOtp = generateOrderOtp();

      const replacementMessage = buildReplacementAssignedMessage(
        order.serviceName,
        newWorker,
        previousWorker
      );

      const updated = await prisma.serviceOrder.update({
        where: { id },
        data: {
          status: "WORKER_ASSIGNED",
          previousWorkerName: previousWorker,
          assignedWorkerName: newWorker,
          replacementCount: { increment: 1 },
          replacementRequestedAt: null,
          replacementReason: null,
          visitOtp,
          visitOtpGeneratedAt: new Date(),
          visitOtpVerifiedAt: null,
          completionOtp: null,
          completionOtpGeneratedAt: null,
          completionOtpVerifiedAt: null,
          customerMessage: replacementMessage,
        },
      });

      await pushServiceCustomerWhatsApp(order, replacementMessage);
      revalidateOrderPaths();

      return NextResponse.json({
        success: true,
        order: updated,
        message: "Replacement professional assigned. New site OTP sent to customer.",
      });
    }

    if (action === "decline_replacement") {
      if (!order.replacementRequestedAt) {
        return NextResponse.json(
          { error: "No pending replacement request for this order" },
          { status: 400 }
        );
      }

      const declinedMessage = buildReplacementDeclinedMessage();
      const updated = await prisma.serviceOrder.update({
        where: { id },
        data: {
          replacementRequestedAt: null,
          replacementReason: null,
          customerMessage: declinedMessage,
        },
      });

      await pushServiceCustomerWhatsApp(order, declinedMessage);
      revalidateOrderPaths();

      return NextResponse.json({
        success: true,
        order: updated,
        message: "Replacement request declined.",
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("admin order update error:", error);
    return NextResponse.json({ error: "Failed to update service request" }, { status: 500 });
  }
}
