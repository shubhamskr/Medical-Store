import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { Card } from "@/components/ui/card";
import { AdminMaterialOrderActions } from "@/components/admin/admin-material-order-actions";
import { AdminNotificationsBar } from "@/components/admin/admin-notifications-bar";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ADMIN_NAV } from "@/lib/admin-nav";
import { MATERIAL_ORDER_STATUS_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function AdminMaterialOrdersPage() {
  const session = await getSession();

  let orders: Awaited<
    ReturnType<typeof prisma.materialOrder.findMany<{ include: { customer: true } }>>
  > = [];

  try {
    orders = await prisma.materialOrder.findMany({
      include: { customer: true },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("admin material orders page error:", error);
  }

  const pendingQuotes = orders.filter((o) => o.status === "QUOTE_REQUESTED");
  const awaitingDeliveryOtp = orders.filter((o) => o.status === "DELIVERED");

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
                name: "Admin",
              }
            : null
        }
      />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          <DashboardNav items={[...ADMIN_NAV]} title="Admin" />
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold">Construction Material Orders</h1>
            <p className="mt-1 text-gray-600">
              Manage quote requests, official rate submissions, split payments, and delivery OTP
              verification for construction materials.
            </p>

            <AdminNotificationsBar />

            {pendingQuotes.length > 0 && (
              <Card className="mt-6 border-amber-200 bg-amber-50">
                <p className="text-sm font-semibold text-amber-900">
                  {pendingQuotes.length} quote request(s) awaiting official rate submission
                </p>
              </Card>
            )}

            {awaitingDeliveryOtp.length > 0 && (
              <Card className="mt-4 border-emerald-200 bg-emerald-50">
                <p className="text-sm font-semibold text-emerald-900">
                  {awaitingDeliveryOtp.length} delivered order(s) awaiting delivery OTP verification
                </p>
              </Card>
            )}

            {orders.length === 0 ? (
              <Card className="mt-6 text-center text-gray-600">No material orders yet.</Card>
            ) : (
              <div className="mt-6 space-y-6">
                {orders.map((order) => (
                  <div key={order.id} id={`material-order-${order.id}`}>
                    <Card>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h2 className="text-lg font-semibold text-gray-900">{order.materialName}</h2>
                          <p className="text-sm text-gray-500">Order ID: {order.orderNumber}</p>
                          <p className="text-sm text-gray-500">
                            Customer: {order.customer.firstName} {order.customer.lastName} ·{" "}
                            {order.customer.mobile}
                          </p>
                        </div>
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                          {MATERIAL_ORDER_STATUS_LABELS[order.status] ?? order.status}
                        </span>
                      </div>

                      <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        {order.materialBrand && (
                          <div>
                            <dt className="text-gray-500">Cement Brand</dt>
                            <dd className="font-medium">{order.materialBrand}</dd>
                          </div>
                        )}
                        {order.notes && (
                          <div className="sm:col-span-2">
                            <dt className="text-gray-500">Customer Requirements</dt>
                            <dd className="font-medium">{order.notes}</dd>
                          </div>
                        )}
                        {order.adminQuoteNotes && (
                          <div className="sm:col-span-2">
                            <dt className="text-gray-500">Official Quote Details</dt>
                            <dd className="font-medium">{order.adminQuoteNotes}</dd>
                          </div>
                        )}
                        {order.quotedTotalPrice && (
                          <div>
                            <dt className="text-gray-500">Official Quote</dt>
                            <dd className="font-medium text-emerald-700">
                              ₹{order.quotedTotalPrice.toLocaleString("en-IN")}
                            </dd>
                          </div>
                        )}
                        {order.depositAmount && (
                          <div>
                            <dt className="text-gray-500">Advance (50%)</dt>
                            <dd className="font-medium">₹{order.depositAmount.toLocaleString("en-IN")}</dd>
                          </div>
                        )}
                        {order.balanceAmount && (
                          <div>
                            <dt className="text-gray-500">Balance (50%)</dt>
                            <dd className="font-medium">₹{order.balanceAmount.toLocaleString("en-IN")}</dd>
                          </div>
                        )}
                        {order.deliveryAddress && (
                          <div className="sm:col-span-2">
                            <dt className="text-gray-500">Delivery Address</dt>
                            <dd className="font-medium">{order.deliveryAddress}</dd>
                          </div>
                        )}
                        {order.preferredDeliveryAt && (
                          <div>
                            <dt className="text-gray-500">Preferred Delivery</dt>
                            <dd className="font-medium">{formatDateTime(order.preferredDeliveryAt)}</dd>
                          </div>
                        )}
                        {order.quoteDeadlineAt && order.status === "QUOTE_REQUESTED" && (
                          <div>
                            <dt className="text-gray-500">Quote Deadline</dt>
                            <dd className="font-medium">{formatDateTime(order.quoteDeadlineAt)}</dd>
                          </div>
                        )}
                      </dl>

                      <AdminMaterialOrderActions orderId={order.id} status={order.status} />
                    </Card>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
