import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { Card } from "@/components/ui/card";
import { SupportChat } from "@/components/support/support-chat";
import { AdminSupportReply } from "@/components/support/admin-support-reply";
import { AdminNotificationsBar } from "@/components/admin/admin-notifications-bar";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  GENDER_LABELS,
  ORDER_STATUS_LABELS,
  SUPPORT_CATEGORY_LABELS,
  SUPPORT_STATUS_LABELS,
} from "@/lib/constants";
import { ADMIN_NAV } from "@/lib/admin-nav";

export const dynamic = "force-dynamic";

export default async function AdminSupportPage() {
  const session = await getSession();

  let tickets: Awaited<
    ReturnType<
      typeof prisma.supportTicket.findMany<{
        include: {
          customer: true;
          order: true;
          messages: { orderBy: { createdAt: "asc" } };
        };
      }>
    >
  > = [];

  try {
    tickets = await prisma.supportTicket.findMany({
      include: {
        customer: true,
        order: true,
        messages: { orderBy: { createdAt: "asc" } },
      },
      orderBy: { updatedAt: "desc" },
    });
  } catch (error) {
    console.error("admin support page error:", error);
  }

  const pendingCount = tickets.filter(
    (t) => t.status === "OPEN" || t.status === "AWAITING_ADMIN"
  ).length;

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
            <h1 className="text-2xl font-bold">Customer Support</h1>
            <p className="mt-1 text-gray-600">
              Review customer issues, reply, and manage support conversations
            </p>

            <AdminNotificationsBar />

            {pendingCount > 0 && (
              <Card className="mt-6 border-amber-200 bg-amber-50">
                <p className="text-sm font-semibold text-amber-900">
                  {pendingCount} ticket(s) awaiting admin response
                </p>
              </Card>
            )}

            {tickets.length === 0 ? (
              <Card className="mt-6 text-center text-gray-600">
                No support tickets yet.
              </Card>
            ) : (
              <div className="mt-6 space-y-6">
                {tickets.map((ticket) => {
                  const messages = ticket.messages.map((m) => ({
                    ...m,
                    createdAt: m.createdAt.toISOString(),
                  }));
                  const canReply =
                    ticket.status === "OPEN" || ticket.status === "AWAITING_ADMIN";

                  return (
                    <div key={ticket.id} id={`ticket-${ticket.id}`}>
                    <Card>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h2 className="text-lg font-semibold text-gray-900">{ticket.subject}</h2>
                          <p className="text-sm text-gray-500">
                            {SUPPORT_CATEGORY_LABELS[ticket.category]} · Ticket{" "}
                            {ticket.ticketNumber}
                          </p>
                        </div>
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                          {SUPPORT_STATUS_LABELS[ticket.status]}
                        </span>
                      </div>

                      <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                          <dt className="text-gray-500">Customer ID</dt>
                          <dd className="font-medium text-amber-700">
                            {ticket.customer.customerNumber}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-gray-500">Customer</dt>
                          <dd className="font-medium">
                            {ticket.customer.firstName} {ticket.customer.lastName}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-gray-500">Mobile</dt>
                          <dd className="font-medium">{ticket.customer.mobile}</dd>
                        </div>
                        <div>
                          <dt className="text-gray-500">Email</dt>
                          <dd className="font-medium">{ticket.customer.email || "—"}</dd>
                        </div>
                        <div>
                          <dt className="text-gray-500">Gender</dt>
                          <dd className="font-medium">{GENDER_LABELS[ticket.customer.gender]}</dd>
                        </div>
                        {ticket.order && (
                          <div>
                            <dt className="text-gray-500">Linked Order</dt>
                            <dd className="font-medium">
                              {ticket.order.orderNumber} — {ticket.order.serviceName} (
                              {ORDER_STATUS_LABELS[ticket.order.status]})
                            </dd>
                          </div>
                        )}
                        <div className="sm:col-span-2">
                          <dt className="text-gray-500">Address</dt>
                          <dd className="font-medium">{ticket.customer.address}</dd>
                        </div>
                      </dl>

                      <div className="mt-4 max-h-72 overflow-y-auto rounded-xl bg-gray-50 p-4">
                        <SupportChat messages={messages} />
                      </div>

                      <AdminSupportReply ticketId={ticket.id} canReply={canReply} />

                      {ticket.status === "CLOSED" && ticket.rating && (
                        <p className="mt-3 text-sm text-gray-600">
                          Customer rating: {ticket.rating}/5 stars
                        </p>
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
