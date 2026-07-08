"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";

export function AdminMaterialOrderActions({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [quotedTotalPrice, setQuotedTotalPrice] = useState("");
  const [adminQuoteNotes, setAdminQuoteNotes] = useState("");
  const [deliveryOtp, setDeliveryOtp] = useState("");

  async function runAction(
    action:
      | "submit_quote"
      | "reject"
      | "confirm_deposit"
      | "mark_delivered"
      | "verify_delivery_otp",
    payload: Record<string, unknown> = {}
  ) {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/material-orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");
      setSuccess(data.message);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-4">
      <p className="text-sm font-semibold text-gray-900">Material Order Actions</p>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {success && <p className="mt-2 text-sm text-emerald-700">{success}</p>}

      {status === "QUOTE_REQUESTED" && (
        <div className="mt-3 space-y-3">
          <p className="text-xs text-amber-800">
            Submit the official rate quote within 5 minutes. Enter the total quote amount and specify
            quantity / scope in the quote details.
          </p>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Official Quote Amount (INR) <span className="text-red-500">*</span>
            </label>
            <Input
              type="number"
              min={1}
              value={quotedTotalPrice}
              onChange={(e) => setQuotedTotalPrice(e.target.value)}
              placeholder="Enter total quote amount"
            />
            {Number(quotedTotalPrice) > 0 && (
              <p className="mt-1 text-xs text-emerald-700">
                50/50 split: ₹{Math.ceil(Number(quotedTotalPrice) / 2).toLocaleString("en-IN")} advance ·
                ₹{Math.floor(Number(quotedTotalPrice) / 2).toLocaleString("en-IN")} on delivery
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Quote Details (quantity, brand, delivery scope) <span className="text-red-500">*</span>
            </label>
            <Textarea
              rows={3}
              value={adminQuoteNotes}
              onChange={(e) => setAdminQuoteNotes(e.target.value)}
              placeholder="e.g. 100 cement bori (JSW), 2 trucks balu, delivery to site gate"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() =>
                runAction("submit_quote", {
                  quotedTotalPrice: Number(quotedTotalPrice),
                  adminQuoteNotes: adminQuoteNotes.trim(),
                })
              }
              disabled={loading || !quotedTotalPrice || !adminQuoteNotes.trim()}
            >
              Submit Official Quote
            </Button>
            <Button size="sm" variant="danger" onClick={() => runAction("reject")} disabled={loading}>
              Reject Request
            </Button>
          </div>
        </div>
      )}

      {status === "QUOTE_SENT" && (
        <p className="mt-3 text-sm text-gray-600">
          Official quote submitted. Waiting for the customer to confirm or decline the order.
        </p>
      )}

      {status === "ORDER_CONFIRMED" && (
        <div className="mt-3">
          <p className="text-sm text-gray-600">
            Customer confirmed the order. Confirm once 50% advance payment is received to dispatch material.
          </p>
          <Button size="sm" className="mt-3" onClick={() => runAction("confirm_deposit")} disabled={loading}>
            Confirm Advance Payment Received
          </Button>
        </div>
      )}

      {status === "IN_DELIVERY" && (
        <div className="mt-3">
          <p className="text-sm text-gray-600">
            Material is out for delivery. Mark delivered once the consignment reaches the customer site.
          </p>
          <Button size="sm" className="mt-3" onClick={() => runAction("mark_delivered")} disabled={loading}>
            Mark Material Delivered
          </Button>
        </div>
      )}

      {status === "DELIVERED" && (
        <div className="mt-3 space-y-3">
          <p className="text-sm text-gray-600">
            Material delivered. Collect the remaining 50% balance and enter the delivery verification OTP
            shared by the customer.
          </p>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">Delivery OTP from Customer</label>
            <Input
              value={deliveryOtp}
              onChange={(e) => setDeliveryOtp(e.target.value)}
              placeholder="Enter 3-digit OTP"
              maxLength={3}
            />
          </div>
          <Button
            size="sm"
            onClick={() => runAction("verify_delivery_otp", { otp: deliveryOtp })}
            disabled={loading || deliveryOtp.length < 3}
          >
            Verify OTP & Complete Order
          </Button>
        </div>
      )}
    </div>
  );
}
