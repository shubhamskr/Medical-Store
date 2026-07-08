"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type WorkerStatus = "PENDING_APPROVAL" | "APPROVED" | "PAUSED" | "REJECTED" | "SUSPENDED";

export function AdminWorkerActions({
  workerId,
  status,
}: {
  workerId: string;
  status: WorkerStatus;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function runAction(
    action: "approve" | "reject" | "pause" | "activate" | "suspend" | "revoke"
  ) {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/workers/${workerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");
      setSuccess(data.message);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  if (status === "REJECTED") return null;

  return (
    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
      <p className="text-sm font-semibold text-gray-900">
        {status === "PENDING_APPROVAL" ? "Admin Review" : "Account Controls"}
      </p>
      {status !== "PENDING_APPROVAL" && (
        <p className="mt-1 text-xs text-gray-600">
          Pause temporarily, suspend access, or restore Nestro Expert account status.
        </p>
      )}
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {success && <p className="mt-2 text-sm text-emerald-700">{success}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {status === "PENDING_APPROVAL" && (
          <>
            <Button size="sm" onClick={() => runAction("approve")} disabled={loading}>
              Approve Professional
            </Button>
            <Button size="sm" variant="danger" onClick={() => runAction("reject")} disabled={loading}>
              Decline Registration
            </Button>
          </>
        )}
        {status === "APPROVED" && (
          <>
            <Button size="sm" variant="outline" onClick={() => runAction("pause")} disabled={loading}>
              Pause Account
            </Button>
            <Button size="sm" variant="danger" onClick={() => runAction("suspend")} disabled={loading}>
              Suspend Account
            </Button>
          </>
        )}
        {status === "PAUSED" && (
          <>
            <Button size="sm" onClick={() => runAction("activate")} disabled={loading}>
              Reactivate Account
            </Button>
            <Button size="sm" variant="danger" onClick={() => runAction("suspend")} disabled={loading}>
              Suspend Account
            </Button>
          </>
        )}
        {status === "SUSPENDED" && (
          <Button size="sm" onClick={() => runAction("revoke")} disabled={loading}>
            Revoke Suspension
          </Button>
        )}
      </div>
    </div>
  );
}
