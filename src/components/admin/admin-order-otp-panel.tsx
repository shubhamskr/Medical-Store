"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type AdminOrderOtpPanelProps = {
  orderId: string;
  status: string;
  hasVisitOtp: boolean;
  hasCompletionOtp: boolean;
  workerName: string | null;
};

export function AdminOrderOtpPanel({
  orderId,
  status,
  hasVisitOtp,
  hasCompletionOtp,
}: AdminOrderOtpPanelProps) {
  const router = useRouter();
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function runAction(action: string) {
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");

      setSuccess(data.message);
      setOtp("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  if (status === "WORKER_ASSIGNED") {
    return (
      <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/60 p-4">
        <p className="text-sm font-semibold text-gray-900">Site Verification OTP</p>
        <p className="mt-1 text-xs text-gray-600">
          A site verification OTP was sent to the customer when the professional was assigned. Enter
          the OTP the customer shares on site to start the work.
        </p>

        {hasVisitOtp ? (
          <>
            <div className="mt-3">
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Customer Site OTP
              </label>
              <Input
                placeholder="Enter 3-digit OTP from customer"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 3))}
                maxLength={3}
                inputMode="numeric"
              />
            </div>

            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
            {success && <p className="mt-2 text-sm text-emerald-700">{success}</p>}

            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" onClick={() => runAction("start_work")} disabled={loading || otp.length !== 3}>
                Verify OTP & Start Work
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => runAction("cancel_visit")}
                disabled={loading || otp.length !== 3}
              >
                Verify & Cancel Request
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => runAction("regenerate_visit_otp")}
                disabled={loading}
              >
                Regenerate Site OTP
              </Button>
            </div>
          </>
        ) : (
          <div className="mt-3">
            <p className="text-xs text-amber-800">Site OTP missing — regenerate for the customer.</p>
            <Button
              size="sm"
              className="mt-2"
              variant="outline"
              onClick={() => runAction("regenerate_visit_otp")}
              disabled={loading}
            >
              Regenerate Site OTP
            </Button>
          </div>
        )}
      </div>
    );
  }

  if (status === "IN_PROGRESS") {
    return (
      <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
        <p className="text-sm font-semibold text-gray-900">Work Completion OTP</p>
        <p className="mt-1 text-xs text-gray-600">
          Work is in progress. The completion OTP is already on the customer dashboard — ask for it
          once the professional finishes the job, then verify below.
        </p>

        {hasCompletionOtp && (
          <p className="mt-2 text-xs font-medium text-emerald-800">
            Completion OTP active on customer dashboard
          </p>
        )}

        <div className="mt-3">
          <label className="mb-1 block text-xs font-medium text-gray-700">
            Customer Completion OTP
          </label>
          <Input
            placeholder="Enter 3-digit completion OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 3))}
            maxLength={3}
            inputMode="numeric"
          />
        </div>

        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        {success && <p className="mt-2 text-sm text-emerald-700">{success}</p>}

        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => runAction("complete_work")} disabled={loading || otp.length !== 3}>
            Verify OTP & Mark Completed
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => runAction("generate_completion_otp")}
            disabled={loading}
          >
            Regenerate Completion OTP
          </Button>
        </div>
      </div>
    );
  }

  return null;
}
