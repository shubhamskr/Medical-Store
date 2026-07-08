"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea, Select } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  ORDER_STATUS_LABELS,
  SUPPORT_CATEGORIES,
  SUPPORT_CATEGORY_LABELS,
  SUPPORT_STATUS_LABELS,
} from "@/lib/constants";

type OpenOrder = {
  id: string;
  orderNumber: string;
  serviceName: string;
  status: string;
};

type TicketSummary = {
  id: string;
  ticketNumber: string;
  subject: string;
  category: string;
  status: string;
  rating: number | null;
  updatedAt: string;
  messages: { message: string }[];
};

export function CustomerSupportPanel({
  tickets,
  openOrders,
}: {
  tickets: TicketSummary[];
  openOrders: OpenOrder[];
}) {
  const router = useRouter();
  const [category, setCategory] = useState("");
  const [orderId, setOrderId] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isOrderRelated = category === "ORDER_RELATED";

  async function createTicket(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (isOrderRelated && !orderId) {
      setError("Please select the order you need help with.");
      return;
    }

    if (isOrderRelated && openOrders.length === 0) {
      setError("You have no active orders to raise an order-related inquiry.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, orderId: isOrderRelated ? orderId : null, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create ticket");

      setCategory("");
      setOrderId("");
      setMessage("");
      router.push(`/customer/support/${data.ticket.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <Card>
        <h2 className="text-lg font-semibold text-gray-900">Submit a Support Request</h2>
        <p className="mt-1 text-sm text-gray-600">
          Choose your inquiry type and describe your issue. Our admin team will respond with full
          conversation history preserved.
        </p>

        <form onSubmit={createTicket} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Inquiry Type</label>
            <Select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setOrderId("");
              }}
              required
            >
              <option value="">Select inquiry type</option>
              {SUPPORT_CATEGORIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>
          </div>

          {isOrderRelated && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
              <label className="mb-1 block text-sm font-medium text-gray-900">
                Select Active Order
              </label>
              <p className="mb-3 text-xs text-gray-600">
                Only orders that are not yet completed or closed are listed here.
              </p>
              {openOrders.length === 0 ? (
                <p className="text-sm text-amber-800">
                  No active orders found. Please place a service request first or choose another
                  inquiry type.
                </p>
              ) : (
                <Select value={orderId} onChange={(e) => setOrderId(e.target.value)} required>
                  <option value="">Choose your order</option>
                  {openOrders.map((order) => (
                    <option key={order.id} value={order.id}>
                      {order.orderNumber} — {order.serviceName} (
                      {ORDER_STATUS_LABELS[order.status]})
                    </option>
                  ))}
                </Select>
              )}
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Your Message</label>
            <Textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your issue in detail"
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={loading || (isOrderRelated && openOrders.length === 0)}>
            {loading ? "Submitting..." : "Submit Support Request"}
          </Button>
        </form>
      </Card>

      <div>
        <h2 className="text-lg font-semibold text-gray-900">Support History</h2>
        {tickets.length === 0 ? (
          <Card className="mt-4 text-center text-sm text-gray-600">
            No support tickets yet.
          </Card>
        ) : (
          <div className="mt-4 space-y-3">
            {tickets.map((ticket) => (
              <Link key={ticket.id} href={`/customer/support/${ticket.id}`}>
                <Card className="transition hover:border-amber-300 hover:shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-gray-900">{ticket.subject}</p>
                      <p className="text-sm text-gray-500">
                        {SUPPORT_CATEGORY_LABELS[ticket.category]} · Ticket {ticket.ticketNumber}
                      </p>
                      <p className="mt-1 line-clamp-1 text-sm text-gray-600">
                        {ticket.messages[0]?.message}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                      {SUPPORT_STATUS_LABELS[ticket.status]}
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
