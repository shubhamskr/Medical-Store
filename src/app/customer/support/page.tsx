import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CustomerNav } from "@/components/layout/customer-nav";
import { CustomerSupportPanel } from "@/components/support/customer-support-panel";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OPEN_ORDER_STATUSES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function CustomerSupportPage() {
  const session = await getSession();

  let tickets: Awaited<
    ReturnType<
      typeof prisma.supportTicket.findMany<{
        include: { messages: { orderBy: { createdAt: "desc" }; take: 1 } };
      }>
    >
  > = [];
  let openOrders: Awaited<ReturnType<typeof prisma.serviceOrder.findMany>> = [];

  try {
    if (session?.userId) {
      tickets = await prisma.supportTicket.findMany({
        where: { customerId: session.userId },
        include: { messages: { orderBy: { createdAt: "desc" }, take: 1 } },
        orderBy: { updatedAt: "desc" },
      });
      openOrders = await prisma.serviceOrder.findMany({
        where: {
          customerId: session.userId,
          status: { in: [...OPEN_ORDER_STATUSES] },
        },
        orderBy: { createdAt: "desc" },
      });
    }
  } catch (error) {
    console.error("customer support page error:", error);
  }

  const serializedTickets = tickets.map((t) => ({
    ...t,
    updatedAt: t.updatedAt.toISOString(),
  }));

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
      <main className="mx-auto max-w-3xl px-4 py-8">
        <CustomerNav />

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Support Center</h1>
          <p className="mt-1 text-gray-600">
            Submit inquiries and track responses from our admin team
          </p>
        </div>

        <CustomerSupportPanel
          tickets={serializedTickets}
          openOrders={openOrders.map((o) => ({
            id: o.id,
            orderNumber: o.orderNumber,
            serviceName: o.serviceName,
            status: o.status,
          }))}
        />
      </main>
      <Footer />
    </>
  );
}
