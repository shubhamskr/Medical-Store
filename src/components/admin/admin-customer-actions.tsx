"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type CustomerStatus = "ACTIVE" | "PAUSED" | "SUSPENDED";

export function AdminCustomerActions({
  customerId,
  status,
}: {
  customerId: string;
  status: CustomerStatus;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function runAction(action: "pause" | "activate" | "suspend" | "revoke") {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/customers/${customerId}`, {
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

  return (
    <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/60 p-4">
      <p className="text-sm font-semibold text-gray-900">Account Controls</p>
      <p className="mt-1 text-xs text-gray-600">
        Pause temporarily, suspend access, or restore customer account status.
      </p>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {success && <p className="mt-2 text-sm text-emerald-700">{success}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {status === "ACTIVE" && (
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
