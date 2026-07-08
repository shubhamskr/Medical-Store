import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CustomerNav } from "@/components/layout/customer-nav";
import { Card } from "@/components/ui/card";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CUSTOMER_STATUS_DESCRIPTIONS, CUSTOMER_STATUS_LABELS } from "@/lib/constants";
import { getActiveConstructionMaterials, getActiveServiceCatalog } from "@/lib/catalog";
import { CustomerCatalogTabs } from "@/components/customer/customer-catalog-tabs";
import { CustomerNotifications } from "@/components/customer/customer-notifications";

export const dynamic = "force-dynamic";

export default async function CustomerHomePage() {
  const session = await getSession();

  let customer = null;
  let orders: Awaited<ReturnType<typeof prisma.serviceOrder.findMany>> = [];
  let supportReplies: Awaited<ReturnType<typeof prisma.supportTicket.findMany>> = [];
  let materialOrders: Awaited<ReturnType<typeof prisma.materialOrder.findMany>> = [];
  let servicesCatalog: Awaited<ReturnType<typeof getActiveServiceCatalog>> = [];
  let materialsCatalog: Awaited<ReturnType<typeof getActiveConstructionMaterials>> = [];

  try {
    if (session?.userId) {
      customer = await prisma.customer.findUnique({ where: { id: session.userId } });
      orders = await prisma.serviceOrder.findMany({
        where: { customerId: session.userId },
        orderBy: { createdAt: "desc" },
      });
      materialOrders = await prisma.materialOrder.findMany({
        where: { customerId: session.userId },
        orderBy: { createdAt: "desc" },
      });
      [servicesCatalog, materialsCatalog] = await Promise.all([
        getActiveServiceCatalog(),
        getActiveConstructionMaterials(),
      ]);
      supportReplies = await prisma.supportTicket.findMany({
        where: {
          customerId: session.userId,
          status: "AWAITING_CUSTOMER",
        },
        orderBy: { updatedAt: "desc" },
      });
    }
  } catch (error) {
    console.error("customer home error:", error);
  }

  const orderUpdates = orders.filter(
    (o) =>
      o.customerMessage &&
      ["WORKER_ASSIGNED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "REJECTED"].includes(o.status)
  );

  const materialUpdates = materialOrders.filter(
    (o) =>
      o.customerMessage &&
      ["QUOTE_SENT", "ORDER_CONFIRMED", "IN_DELIVERY", "DELIVERED", "COMPLETED", "REJECTED", "QUOTE_EXPIRED"].includes(
        o.status
      )
  );

  return (
    <>
      <Header
        user={
          session
            ? {
                mobile: session.mobile,
                role: session.role,
                firstName: session.firstName,
                lastName: session.lastName,
              }
            : null
        }
      />
      <main className="mx-auto max-w-6xl min-w-0 px-4 py-6 sm:py-8">
        <CustomerNav />

        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Welcome, {customer?.firstName || session?.firstName || "Customer"}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Book services, request material quotes, and track orders in one place.
          </p>
        </div>

        {customer && customer.status !== "ACTIVE" && (
          <Card
            className={
              customer.status === "PAUSED"
                ? "mb-4 border-amber-200 bg-amber-50 p-4"
                : "mb-4 border-red-200 bg-red-50 p-4"
            }
          >
            <p className="font-semibold text-gray-900">
              Account Status: {CUSTOMER_STATUS_LABELS[customer.status]}
            </p>
            <p className="mt-1 text-sm text-gray-700">
              {CUSTOMER_STATUS_DESCRIPTIONS[customer.status]}
            </p>
          </Card>
        )}

        <CustomerNotifications
          orderUpdates={orderUpdates.map((o) => ({
            id: o.id,
            orderNumber: o.orderNumber,
            serviceName: o.serviceName,
            customerMessage: o.customerMessage,
          }))}
          materialUpdates={materialUpdates.map((o) => ({
            id: o.id,
            orderNumber: o.orderNumber,
            materialName: o.materialName,
            customerMessage: o.customerMessage,
          }))}
          supportReplies={supportReplies.map((t) => ({
            id: t.id,
            ticketNumber: t.ticketNumber,
            subject: t.subject,
          }))}
        />

        <CustomerCatalogTabs
          services={servicesCatalog}
          materials={materialsCatalog}
          serviceOrders={orders.map((order) => ({
            id: order.id,
            orderNumber: order.orderNumber,
            serviceName: order.serviceName,
            status: order.status,
            visitAddress: order.visitAddress,
            preferredVisitAt: order.preferredVisitAt.toISOString(),
            assignedWorkerName: order.assignedWorkerName,
            previousWorkerName: order.previousWorkerName,
            notes: order.notes,
            customerMessage: order.customerMessage,
            visitOtp: order.visitOtp,
            completionOtp: order.completionOtp,
            replacementRequestedAt: order.replacementRequestedAt?.toISOString() ?? null,
            replacementCount: order.replacementCount,
            rating: order.rating,
            reviewText: order.reviewText,
          }))}
          materialOrders={materialOrders.map((order) => ({
            id: order.id,
            orderNumber: order.orderNumber,
            materialName: order.materialName,
            materialBrand: order.materialBrand,
            quantity: order.quantity,
            unit: order.unit,
            totalPrice: order.totalPrice,
            quotedTotalPrice: order.quotedTotalPrice,
            depositAmount: order.depositAmount,
            balanceAmount: order.balanceAmount,
            deliveryAddress: order.deliveryAddress,
            preferredDeliveryAt: order.preferredDeliveryAt?.toISOString() ?? null,
            quoteDeadlineAt: order.quoteDeadlineAt?.toISOString() ?? null,
            status: order.status,
            customerMessage: order.customerMessage,
            notes: order.notes,
            adminQuoteNotes: order.adminQuoteNotes,
            deliveryOtp: order.deliveryOtp,
            rating: order.rating,
            reviewText: order.reviewText,
          }))}
          defaultAddress={customer?.address}
          accountActive={customer?.status === "ACTIVE"}
        />
      </main>
      <Footer />
    </>
  );
}
