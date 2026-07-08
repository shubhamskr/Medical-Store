"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import {
  FREE_REPLACEMENT_SLOGAN,
  MAX_FREE_REPLACEMENTS_PER_ORDER,
  REPLACEMENT_ELIGIBLE_STATUSES,
} from "@/lib/constants";

type RequestReplacementPanelProps = {
  orderId: string;
  status: string;
  workerName: string | null;
  replacementRequestedAt: string | null;
  replacementCount: number;
};

export function RequestReplacementPanel({
  orderId,
  status,
  workerName,
  replacementRequestedAt,
  replacementCount,
}: RequestReplacementPanelProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isEligible = REPLACEMENT_ELIGIBLE_STATUSES.includes(
    status as (typeof REPLACEMENT_ELIGIBLE_STATUSES)[number]
  );
  const hasPendingRequest = Boolean(replacementRequestedAt);
  const limitReached = replacementCount >= MAX_FREE_REPLACEMENTS_PER_ORDER;

  if (!isEligible && !hasPendingRequest) return null;

  async function submitRequest(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch(`/api/orders/${orderId}/replacement`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit request");

      setSuccess(data.message);
      setReason("");
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  if (hasPendingRequest) {
    return (
      <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        <p className="font-semibold">Free Replacement Request — Under Review</p>
        <p className="mt-1 text-amber-900">
          Our admin team is reviewing your request. A new professional will be assigned at no
          additional cost once approved.
        </p>
      </div>
    );
  }

  if (limitReached) {
    return (
      <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700">
        The complimentary replacement for this service request has already been used.
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-emerald-100 p-2 text-emerald-700">
          <RefreshCw className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <p className="font-semibold text-gray-900">{FREE_REPLACEMENT_SLOGAN}</p>
          <p className="mt-1 text-sm text-gray-600">
            Not satisfied with {workerName ?? "your assigned professional"}? Request a complimentary
            replacement. Our team will assign a new professional at no extra charge.
          </p>

          {!open ? (
            <Button size="sm" variant="outline" className="mt-3" onClick={() => setOpen(true)}>
              Request Free Replacement
            </Button>
          ) : (
            <form onSubmit={submitRequest} className="mt-3 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Reason for Replacement
                </label>
                <Textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Please describe why you would like a different professional"
                  required
                />
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              {success && <p className="text-sm text-emerald-700">{success}</p>}
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button type="submit" size="sm" className="w-full sm:w-auto" disabled={loading}>
                  {loading ? "Submitting..." : "Submit Request"}
                </Button>
                <Button type="button" size="sm" variant="ghost" className="w-full sm:w-auto" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
