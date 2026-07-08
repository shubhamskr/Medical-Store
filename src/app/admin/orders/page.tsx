import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { Card } from "@/components/ui/card";
import { AdminOrderActions } from "@/components/admin/admin-order-actions";
import { AdminOrderOtpPanel } from "@/components/admin/admin-order-otp-panel";
import { AdminReplacementPanel } from "@/components/admin/admin-replacement-panel";
import { AdminNotificationsBar } from "@/components/admin/admin-notifications-bar";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GENDER_LABELS, ORDER_STATUS_LABELS } from "@/lib/constants";
import { ADMIN_NAV } from "@/lib/admin-nav";
import { Star } from "lucide-react";

export const dynamic = "force-dynamic";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function buildWorkerRatings(
  orders: { assignedWorkerName: string | null; rating: number | null; status: string }[]
) {
  const map: Record<string, { total: number; count: number }> = {};

  for (const order of orders) {
    if (order.status === "COMPLETED" && order.rating && order.assignedWorkerName) {
      const name = order.assignedWorkerName;
      if (!map[name]) map[name] = { total: 0, count: 0 };
      map[name].total += order.rating;
      map[name].count += 1;
    }
  }

  const result: Record<string, { avg: number; count: number }> = {};
  for (const [name, data] of Object.entries(map)) {
    result[name] = { avg: data.total / data.count, count: data.count };
  }
  return result;
}

export default async function AdminOrdersPage() {
  const session = await getSession();

  let orders: Awaited<
    ReturnType<
      typeof prisma.serviceOrder.findMany<{ include: { customer: true } }>
    >
  > = [];

  try {
    orders = await prisma.serviceOrder.findMany({
      include: { customer: true },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("admin orders page error:", error);
  }

  const workerRatings = buildWorkerRatings(orders);
  const pendingOrders = orders.filter((o) => o.status === "PENDING_ADMIN_APPROVAL");
  const replacementRequests = orders.filter((o) => o.replacementRequestedAt);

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
            <h1 className="text-2xl font-bold">Service Requests</h1>
            <p className="mt-1 text-gray-600">
              Review requests, verify on-site OTPs, and manage work completion
            </p>

            <AdminNotificationsBar />

            {replacementRequests.length > 0 && (
              <Card className="mt-6 border-emerald-200 bg-emerald-50">
                <p className="text-sm font-semibold text-emerald-900">
                  {replacementRequests.length} free replacement request(s) awaiting assignment
                </p>
              </Card>
            )}

            {pendingOrders.length > 0 && (
              <Card className="mt-6 border-amber-200 bg-amber-50">
                <p className="text-sm font-semibold text-amber-900">
                  {pendingOrders.length} request(s) awaiting your approval
                </p>
              </Card>
            )}

            {orders.length === 0 ? (
              <Card className="mt-6 text-center text-gray-600">
                No service requests have been submitted yet.
              </Card>
            ) : (
              <div className="mt-6 space-y-6">
                {orders.map((order) => {
                  const workerRating = order.assignedWorkerName
                    ? workerRatings[order.assignedWorkerName]
                    : null;

                  return (
                    <div key={order.id} id={`order-${order.id}`}>
                    <Card>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h2 className="text-lg font-semibold text-gray-900">{order.serviceName}</h2>
                          <p className="text-sm text-gray-500">Request ID: {order.orderNumber}</p>
                          <p className="text-xs text-gray-400">
                            Submitted on {formatDateTime(order.createdAt)}
                          </p>
                        </div>
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                          {ORDER_STATUS_LABELS[order.status]}
                        </span>
                      </div>

                      <div className="mt-4 rounded-xl bg-gray-50 p-4">
                        <h3 className="text-sm font-semibold text-gray-900">Customer Details</h3>
                        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                          <div>
                            <dt className="text-gray-500">Customer ID</dt>
                            <dd className="font-medium text-amber-700">
                              {order.customer.customerNumber}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-gray-500">Full Name</dt>
                            <dd className="font-medium">
                              {order.customer.firstName} {order.customer.lastName}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-gray-500">Mobile</dt>
                            <dd className="font-medium">{order.customer.mobile}</dd>
                          </div>
                          <div>
                            <dt className="text-gray-500">Gender</dt>
                            <dd className="font-medium">{GENDER_LABELS[order.customer.gender]}</dd>
                          </div>
                          <div>
                            <dt className="text-gray-500">Email</dt>
                            <dd className="font-medium">
                              {order.customer.email || "—"}
                              {order.customer.email && (
                                <span className="ml-1 text-xs text-gray-500">
                                  ({order.customer.emailVerified ? "Verified" : "Not verified"})
                                </span>
                              )}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-gray-500">Registered Address</dt>
                            <dd className="font-medium">{order.customer.address}</dd>
                          </div>
                        </dl>
                      </div>

                      <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="text-gray-500">Visit Address</dt>
                          <dd className="font-medium">{order.visitAddress}</dd>
                        </div>
                        <div>
                          <dt className="text-gray-500">Preferred Visit Time</dt>
                          <dd className="font-medium">{formatDateTime(order.preferredVisitAt)}</dd>
                        </div>
                        {order.notes && (
                          <div className="sm:col-span-2">
                            <dt className="text-gray-500">Customer Notes</dt>
                            <dd className="font-medium">{order.notes}</dd>
                          </div>
                        )}
                        {order.assignedWorkerName && (
                          <div>
                            <dt className="text-gray-500">Assigned Professional</dt>
                            <dd className="font-medium">
                              {order.assignedWorkerName}
                              {workerRating && (
                                <span className="ml-2 inline-flex items-center gap-1 text-xs text-amber-700">
                                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                  {workerRating.avg.toFixed(1)} ({workerRating.count} review
                                  {workerRating.count > 1 ? "s" : ""})
                                </span>
                              )}
                            </dd>
                          </div>
                        )}
                        {order.visitOtpVerifiedAt && (
                          <div>
                            <dt className="text-gray-500">Site Verified At</dt>
                            <dd className="font-medium">{formatDateTime(order.visitOtpVerifiedAt)}</dd>
                          </div>
                        )}
                        {order.completedAt && (
                          <div>
                            <dt className="text-gray-500">Completed At</dt>
                            <dd className="font-medium">{formatDateTime(order.completedAt)}</dd>
                          </div>
                        )}
                        {order.cancelledAt && (
                          <div>
                            <dt className="text-gray-500">Cancelled At</dt>
                            <dd className="font-medium">{formatDateTime(order.cancelledAt)}</dd>
                          </div>
                        )}
                        {order.previousWorkerName && (
                          <div>
                            <dt className="text-gray-500">Previous Professional</dt>
                            <dd className="font-medium">{order.previousWorkerName}</dd>
                          </div>
                        )}
                        {order.rating && (
                          <div>
                            <dt className="text-gray-500">Customer Rating</dt>
                            <dd className="font-medium">{order.rating}/5 stars</dd>
                          </div>
                        )}
                      </dl>

                      {order.status === "PENDING_ADMIN_APPROVAL" && (
                        <AdminOrderActions orderId={order.id} serviceName={order.serviceName} />
                      )}

                      {order.replacementRequestedAt && order.replacementReason && (
                        <AdminReplacementPanel
                          orderId={order.id}
                          replacementReason={order.replacementReason}
                          currentWorkerName={order.assignedWorkerName}
                          replacementCount={order.replacementCount}
                        />
                      )}

                      {(order.status === "WORKER_ASSIGNED" || order.status === "IN_PROGRESS") &&
                        !order.replacementRequestedAt && (
                        <AdminOrderOtpPanel
                          orderId={order.id}
                          status={order.status}
                          hasVisitOtp={Boolean(order.visitOtp)}
                          hasCompletionOtp={Boolean(order.completionOtp)}
                          workerName={order.assignedWorkerName}
                        />
                      )}
                    </Card>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
