import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CustomerNav } from "@/components/layout/customer-nav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SupportChat } from "@/components/support/support-chat";
import { SupportFeedback } from "@/components/support/support-feedback";
import { SupportRating } from "@/components/support/support-rating";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ORDER_STATUS_LABELS,
  SUPPORT_CATEGORY_LABELS,
  SUPPORT_STATUS_LABELS,
} from "@/lib/constants";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

export default async function CustomerSupportDetailPage({ params }: PageProps) {
  const session = await getSession();
  const { id } = await params;

  let ticket = null;

  try {
    ticket = await prisma.supportTicket.findUnique({
      where: { id },
      include: {
        order: true,
        messages: { orderBy: { createdAt: "asc" } },
      },
    });
  } catch (error) {
    console.error("customer support detail error:", error);
  }

  if (!ticket || !session || ticket.customerId !== session.userId) {
    notFound();
  }

  const messages = ticket.messages.map((m) => ({
    ...m,
    createdAt: m.createdAt.toISOString(),
  }));

  return (
    <>
      <Header
        user={{
          mobile: session.mobile,
          role: session.role,
          firstName: session.firstName,
          lastName: session.lastName,
        }}
      />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <CustomerNav />

        <Link href="/customer/support">
          <Button variant="ghost" size="sm">
            ← Back to Support
          </Button>
        </Link>

        <Card className="mt-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h1 className="text-xl font-bold text-gray-900">{ticket.subject}</h1>
              <p className="text-sm text-gray-500">
                {SUPPORT_CATEGORY_LABELS[ticket.category]} · Ticket {ticket.ticketNumber}
              </p>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
              {SUPPORT_STATUS_LABELS[ticket.status]}
            </span>
          </div>

          {ticket.order && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3 text-sm">
              <p className="font-medium text-gray-900">Linked Order</p>
              <p className="mt-1 text-gray-700">
                {ticket.order.orderNumber} — {ticket.order.serviceName} (
                {ORDER_STATUS_LABELS[ticket.order.status]})
              </p>
              <Link
                href={`/customer/home#order-${ticket.order.id}`}
                className="mt-2 inline-block text-sm font-medium text-amber-700 hover:underline"
              >
                View order on dashboard →
              </Link>
            </div>
          )}

          <div className="mt-6 max-h-[420px] overflow-y-auto rounded-xl bg-gray-50 p-4">
            <SupportChat messages={messages} />
          </div>

          {ticket.status === "AWAITING_CUSTOMER" && <SupportFeedback ticketId={ticket.id} />}
          {ticket.status === "PENDING_RATING" && <SupportRating ticketId={ticket.id} />}

          {ticket.status === "CLOSED" && ticket.rating && (
            <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              Ticket closed · Your rating: {ticket.rating}/5 stars
            </div>
          )}

          {ticket.status === "OPEN" && (
            <p className="mt-4 text-sm text-gray-600">
              Your request has been sent to admin. You will be notified here when they respond.
            </p>
          )}

          {ticket.status === "AWAITING_ADMIN" && (
            <p className="mt-4 text-sm text-amber-800">
              Your concern has been sent back to admin for further review.
            </p>
          )}
        </Card>
      </main>
      <Footer />
    </>
  );
}
