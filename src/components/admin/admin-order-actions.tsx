"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type AdminOrderActionsProps = {
  orderId: string;
  serviceName: string;
};

export function AdminOrderActions({ orderId, serviceName }: AdminOrderActionsProps) {
  const router = useRouter();
  const [workerName, setWorkerName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleAction(action: "approve" | "reject") {
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, assignedWorkerName: workerName }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Action failed");

      setSuccess(data.message);
      setWorkerName("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/60 p-4">
      <p className="text-sm font-semibold text-gray-900">Admin Review</p>
      <p className="mt-1 text-xs text-gray-600">
        Approve this {serviceName} request and assign a qualified professional.
      </p>

      <div className="mt-3">
        <label className="mb-1 block text-xs font-medium text-gray-700">
          Assigned Professional Name
        </label>
        <Input
          placeholder="Enter professional name to assign"
          value={workerName}
          onChange={(e) => setWorkerName(e.target.value)}
        />
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {success && <p className="mt-2 text-sm text-emerald-700">{success}</p>}

      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => handleAction("approve")} disabled={loading}>
          {loading ? "Processing..." : "Approve & Assign"}
        </Button>
        <Button
          size="sm"
          variant="danger"
          onClick={() => handleAction("reject")}
          disabled={loading}
        >
          Decline Request
        </Button>
      </div>
    </div>
  );
}
