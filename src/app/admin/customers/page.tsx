import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { Card } from "@/components/ui/card";
import { AdminNotificationsBar } from "@/components/admin/admin-notifications-bar";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminCustomerActions } from "@/components/admin/admin-customer-actions";
import { GENDER_LABELS, CUSTOMER_STATUS_LABELS, ORDER_STATUS_LABELS } from "@/lib/constants";
import { ADMIN_NAV } from "@/lib/admin-nav";

export const dynamic = "force-dynamic";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function AdminCustomersPage() {
  const session = await getSession();

  let customers: Awaited<
    ReturnType<
      typeof prisma.customer.findMany<{ include: { orders: true } }>
    >
  > = [];
  let fetchError: string | null = null;

  try {
    customers = await prisma.customer.findMany({
      include: {
        orders: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("admin customers page error:", error);
    fetchError =
      error instanceof Error
        ? error.message
        : "Unable to load customers from the database.";
  }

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
            <h1 className="text-2xl font-bold">All Customers</h1>
            <p className="mt-1 text-gray-600">
              Complete customer profiles with verification status and service history
            </p>

            <AdminNotificationsBar />

            {fetchError && (
              <Card className="mt-6 border-red-200 bg-red-50 text-red-800">
                <p className="font-semibold">Failed to load customers</p>
                <p className="mt-1 text-sm">{fetchError}</p>
                <p className="mt-2 text-xs">
                  Try restarting the dev server and run: npx prisma generate
                </p>
              </Card>
            )}

            {!fetchError && customers.length === 0 && (
              <Card className="mt-6 text-center text-gray-600">
                No customers have registered yet.
              </Card>
            )}

            {!fetchError && customers.length > 0 && (
              <div className="mt-6 space-y-6">
                <p className="text-sm text-gray-500">{customers.length} customer(s) registered</p>
                {customers.map((customer) => (
                  <div key={customer.id} id={`customer-${customer.id}`}>
                  <Card>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                          {customer.firstName} {customer.lastName}
                        </h2>
                        <p className="text-sm text-gray-500">Customer ID: {customer.customerNumber}</p>
                        <p className="text-sm text-gray-500">
                          Registered on {formatDateTime(customer.createdAt)}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-800">
                          {customer.orders.length} request(s)
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            customer.status === "ACTIVE"
                              ? "bg-emerald-100 text-emerald-800"
                              : customer.status === "PAUSED"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {CUSTOMER_STATUS_LABELS[customer.status] ?? "Active Account"}
                        </span>
                      </div>
                    </div>

                    <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <dt className="text-gray-500">First Name</dt>
                        <dd className="font-medium">{customer.firstName}</dd>
                      </div>
                      <div>
                        <dt className="text-gray-500">Last Name</dt>
                        <dd className="font-medium">{customer.lastName}</dd>
                      </div>
                      <div>
                        <dt className="text-gray-500">Mobile Number</dt>
                        <dd className="font-medium">{customer.mobile}</dd>
                      </div>
                      <div>
                        <dt className="text-gray-500">Mobile Verified</dt>
                        <dd className="font-medium">
                          {customer.mobileVerified ? "Yes" : "No"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-gray-500">Gender</dt>
                        <dd className="font-medium">{GENDER_LABELS[customer.gender]}</dd>
                      </div>
                      <div>
                        <dt className="text-gray-500">Email Address</dt>
                        <dd className="font-medium">{customer.email || "—"}</dd>
                      </div>
                      <div>
                        <dt className="text-gray-500">Email Verified</dt>
                        <dd className="font-medium">
                          {customer.email
                            ? customer.emailVerified
                              ? "Yes"
                              : "No"
                            : "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-gray-500">Last Updated</dt>
                        <dd className="font-medium">{formatDateTime(customer.updatedAt)}</dd>
                      </div>
                      <div className="sm:col-span-2 lg:col-span-3">
                        <dt className="text-gray-500">Registered Address</dt>
                        <dd className="font-medium">{customer.address}</dd>
                      </div>
                    </dl>

                    <AdminCustomerActions customerId={customer.id} status={customer.status} />

                    {customer.orders.length > 0 && (
                      <div className="mt-5 border-t border-gray-100 pt-4">
                        <h3 className="text-sm font-semibold text-gray-900">Service Requests</h3>
                        <div className="mt-3 space-y-3">
                          {customer.orders.map((order) => (
                            <div
                              key={order.id}
                              className="rounded-lg bg-gray-50 px-4 py-3 text-sm"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div>
                                  <p className="font-medium">{order.serviceName}</p>
                                  <p className="text-gray-500">Request ID: {order.orderNumber}</p>
                                </div>
                                <span className="rounded-full bg-white px-2 py-1 text-xs font-medium text-amber-800">
                                  {ORDER_STATUS_LABELS[order.status]}
                                </span>
                              </div>
                              <dl className="mt-2 grid gap-1 sm:grid-cols-2">
                                <div>
                                  <dt className="text-gray-500">Visit Address</dt>
                                  <dd>{order.visitAddress}</dd>
                                </div>
                                <div>
                                  <dt className="text-gray-500">Preferred Visit Time</dt>
                                  <dd>{formatDateTime(order.preferredVisitAt)}</dd>
                                </div>
                                {order.assignedWorkerName && (
                                  <div>
                                    <dt className="text-gray-500">Assigned Professional</dt>
                                    <dd>{order.assignedWorkerName}</dd>
                                  </div>
                                )}
                                {order.notes && (
                                  <div className="sm:col-span-2">
                                    <dt className="text-gray-500">Notes</dt>
                                    <dd>{order.notes}</dd>
                                  </div>
                                )}
                              </dl>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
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
