import { prisma } from "@/lib/prisma";
import { listLaunchWaitlistEntries } from "@/lib/launch-waitlist-store";
import { cityRequestNotificationId } from "@/lib/admin-notification-seen";

export type AdminNotificationItem = {
  id: string;
  href: string;
  title: string;
  subtitle?: string;
  type:
    | "order_pending"
    | "order_replacement"
    | "order_completion"
    | "support"
    | "customer"
    | "worker"
    | "material_quote"
    | "material_delivery"
    | "city_request";
};

export async function getAdminNotifications(): Promise<AdminNotificationItem[]> {
  const items: AdminNotificationItem[] = [];
  const recentSince = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  try {
    const [pendingOrders, replacementOrders, completionOrders, supportTickets, recentCustomers, pendingWorkers, pendingMaterialQuotes, deliveredMaterialOrders, cityRequests] =
      await Promise.all([
        prisma.serviceOrder.findMany({
          where: { status: "PENDING_ADMIN_APPROVAL" },
          orderBy: { createdAt: "desc" },
          select: { id: true, orderNumber: true, serviceName: true },
        }),
        prisma.serviceOrder.findMany({
          where: { replacementRequestedAt: { not: null } },
          orderBy: { replacementRequestedAt: "desc" },
          select: {
            id: true,
            orderNumber: true,
            serviceName: true,
            assignedWorkerName: true,
            replacementReason: true,
          },
        }),
        prisma.serviceOrder.findMany({
          where: { status: "IN_PROGRESS", completionOtp: { not: null } },
          orderBy: { completionOtpGeneratedAt: "desc" },
          select: { id: true, orderNumber: true, serviceName: true },
        }),
        prisma.supportTicket.findMany({
          where: { status: { in: ["OPEN", "AWAITING_ADMIN"] } },
          orderBy: { updatedAt: "desc" },
          include: {
            customer: { select: { firstName: true, lastName: true } },
          },
        }),
        prisma.customer.findMany({
          where: { createdAt: { gte: recentSince } },
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            customerNumber: true,
            firstName: true,
            lastName: true,
          },
        }),
        prisma.worker.findMany({
          where: { status: "PENDING_APPROVAL" },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            workerNumber: true,
            firstName: true,
            lastName: true,
            primaryTrade: true,
          },
        }),
        prisma.materialOrder.findMany({
          where: { status: "QUOTE_REQUESTED" },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            orderNumber: true,
            materialName: true,
            quantity: true,
            quoteDeadlineAt: true,
            customer: { select: { firstName: true, lastName: true } },
          },
        }),
        prisma.materialOrder.findMany({
          where: { status: "DELIVERED" },
          orderBy: { deliveredAt: "desc" },
          select: { id: true, orderNumber: true, materialName: true },
        }),
        listLaunchWaitlistEntries({ source: "HOMEPAGE" }),
      ]);

    for (const order of pendingOrders) {
      items.push({
        id: `pending-${order.id}`,
        href: `/admin/orders#order-${order.id}`,
        title: `New service request — ${order.serviceName} (${order.orderNumber})`,
        subtitle: "Awaiting your approval and professional assignment",
        type: "order_pending",
      });
    }

    for (const order of replacementOrders) {
      items.push({
        id: `replacement-${order.id}`,
        href: `/admin/orders#order-${order.id}`,
        title: `Free replacement request — ${order.serviceName} (${order.orderNumber})`,
        subtitle: order.replacementReason || `Current professional: ${order.assignedWorkerName ?? "—"}`,
        type: "order_replacement",
      });
    }

    for (const order of completionOrders) {
      items.push({
        id: `completion-${order.id}`,
        href: `/admin/orders#order-${order.id}`,
        title: `Completion OTP pending — ${order.serviceName} (${order.orderNumber})`,
        subtitle: "Verify the customer's completion OTP to mark the job as completed",
        type: "order_completion",
      });
    }

    for (const ticket of supportTickets) {
      const label =
        ticket.status === "OPEN" ? "New support ticket" : "Support ticket reopened";
      items.push({
        id: `support-${ticket.id}`,
        href: `/admin/support#ticket-${ticket.id}`,
        title: `${label} — ${ticket.subject}`,
        subtitle: `${ticket.customer.firstName} ${ticket.customer.lastName} · Ticket ${ticket.ticketNumber}`,
        type: "support",
      });
    }

    for (const customer of recentCustomers) {
      items.push({
        id: `customer-${customer.id}`,
        href: `/admin/customers#customer-${customer.id}`,
        title: `New customer registration — ${customer.firstName} ${customer.lastName}`,
        subtitle: `Customer ID: ${customer.customerNumber}`,
        type: "customer",
      });
    }

    for (const worker of pendingWorkers) {
      items.push({
        id: `worker-${worker.id}`,
        href: `/admin/workers#worker-${worker.id}`,
        title: `New Nestro Expert registration — ${worker.firstName} ${worker.lastName}`,
        subtitle: `Professional ID: ${worker.workerNumber}`,
        type: "worker",
      });
    }

    for (const order of pendingMaterialQuotes) {
      items.push({
        id: `material-quote-${order.id}`,
        href: `/admin/material-orders#material-order-${order.id}`,
        title: `Material quote request — ${order.materialName} (${order.orderNumber})`,
        subtitle: `${order.customer.firstName} ${order.customer.lastName} · Submit quote within 5 minutes`,
        type: "material_quote",
      });
    }

    for (const order of deliveredMaterialOrders) {
      items.push({
        id: `material-delivery-${order.id}`,
        href: `/admin/material-orders#material-order-${order.id}`,
        title: `Delivery OTP pending — ${order.materialName} (${order.orderNumber})`,
        subtitle: "Verify the customer's delivery OTP to complete payment and close the order",
        type: "material_delivery",
      });
    }

    for (const request of cityRequests) {
      items.push({
        id: cityRequestNotificationId(request.id),
        href: `/admin/launch-interest#request-${request.id}`,
        title: `City launch request — ${request.city}`,
        subtitle: [request.name, request.mobile].filter(Boolean).join(" · "),
        type: "city_request",
      });
    }
  } catch (error) {
    console.error("admin notifications error:", error);
  }

  return items;
}
