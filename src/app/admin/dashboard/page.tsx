import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { Card } from "@/components/ui/card";
import { AdminNotificationsBar } from "@/components/admin/admin-notifications-bar";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ADMIN_NAV } from "@/lib/admin-nav";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getSession();

  let stats = { customers: 0, orders: 0, pendingOrders: 0, assignedOrders: 0, pendingSupport: 0, pendingWorkers: 0 };
  try {
    const [customers, orders, pendingOrders, assignedOrders, pendingSupport, pendingWorkers] = await Promise.all([
      prisma.customer.count(),
      prisma.serviceOrder.count(),
      prisma.serviceOrder.count({ where: { status: "PENDING_ADMIN_APPROVAL" } }),
      prisma.serviceOrder.count({ where: { status: "WORKER_ASSIGNED" } }),
      prisma.supportTicket.count({
        where: { status: { in: ["OPEN", "AWAITING_ADMIN"] } },
      }),
      prisma.worker.count({ where: { status: "PENDING_APPROVAL" } }),
    ]);
    stats = { customers, orders, pendingOrders, assignedOrders, pendingSupport, pendingWorkers };
  } catch (error) {
    console.error("admin dashboard error:", error);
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
            <h1 className="text-2xl font-bold">Nestro Admin Dashboard</h1>
            <p className="mt-1 text-gray-600">
              Manage customers, review service requests, and assign professionals
            </p>

            <AdminNotificationsBar />

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <Card>
                <p className="text-sm text-gray-600">Total Customers</p>
                <p className="text-3xl font-bold">{stats.customers}</p>
              </Card>
              <Card>
                <p className="text-sm text-gray-600">Total Requests</p>
                <p className="text-3xl font-bold">{stats.orders}</p>
              </Card>
              <Card>
                <p className="text-sm text-gray-600">Awaiting Approval</p>
                <p className="text-3xl font-bold">{stats.pendingOrders}</p>
              </Card>
              <Card>
                <p className="text-sm text-gray-600">Professionals Assigned</p>
                <p className="text-3xl font-bold">{stats.assignedOrders}</p>
              </Card>
              <Card>
                <p className="text-sm text-gray-600">Support Pending</p>
                <p className="text-3xl font-bold">{stats.pendingSupport}</p>
              </Card>
              <Card>
                <p className="text-sm text-gray-600">Professionals Pending</p>
                <p className="text-3xl font-bold">{stats.pendingWorkers}</p>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
