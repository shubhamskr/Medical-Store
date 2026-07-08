"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { OrderOtpDisplay } from "@/components/customer/order-otp-display";

export function MaterialOrderActions({
  orderId,
  status,
  quotedTotalPrice,
  depositAmount,
  balanceAmount,
  deliveryOtp,
}: {
  orderId: string;
  status: string;
  quotedTotalPrice: number | null;
  depositAmount: number | null;
  balanceAmount: number | null;
  deliveryOtp: string | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function runAction(action: "accept_quote" | "decline_quote") {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await fetch(`/api/material-orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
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
    <div className="mt-4 space-y-3">
      {status === "QUOTE_SENT" && quotedTotalPrice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-semibold text-emerald-950">Official Nestro Rate Quote</p>
          <p className="mt-1 text-2xl font-bold text-emerald-800">
            ₹{quotedTotalPrice.toLocaleString("en-IN")}
          </p>
          {depositAmount && balanceAmount && (
            <p className="mt-2 text-xs text-emerald-900">
              Payment terms: 50% advance (₹{depositAmount.toLocaleString("en-IN")}) before delivery · 50%
              balance (₹{balanceAmount.toLocaleString("en-IN")}) after verified delivery.
            </p>
          )}
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          {success && <p className="mt-2 text-sm text-emerald-700">{success}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => runAction("accept_quote")} disabled={loading}>
              Confirm Order
            </Button>
            <Button size="sm" variant="ghost" onClick={() => runAction("decline_quote")} disabled={loading}>
              Decline Quote
            </Button>
          </div>
        </div>
      )}

      {status === "ORDER_CONFIRMED" && depositAmount && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-semibold">Advance Payment Required</p>
          <p className="mt-1">
            Please arrange 50% advance payment of ₹{depositAmount.toLocaleString("en-IN")} before material
            dispatch. Our admin team will confirm receipt and schedule delivery.
          </p>
        </div>
      )}

      {status === "IN_DELIVERY" && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950">
          <p className="font-semibold">Material Out for Delivery</p>
          <p className="mt-1">
            Advance payment confirmed. Your construction material is scheduled for delivery to your site.
          </p>
        </div>
      )}

      {status === "DELIVERED" && deliveryOtp && (
        <>
          {balanceAmount && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <p className="font-semibold">Balance Payment Due</p>
              <p className="mt-1">
                Material delivered. Please complete the remaining 50% balance of ₹
                {balanceAmount.toLocaleString("en-IN")} and share your delivery verification OTP with our
                admin team.
              </p>
            </div>
          )}
          <OrderOtpDisplay type="delivery" otp={deliveryOtp} workerName={null} />
        </>
      )}
    </div>
  );
}
