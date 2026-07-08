"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type AdminReplacementPanelProps = {
  orderId: string;
  replacementReason: string;
  currentWorkerName: string | null;
  replacementCount: number;
};

export function AdminReplacementPanel({
  orderId,
  replacementReason,
  currentWorkerName,
  replacementCount,
}: AdminReplacementPanelProps) {
  const router = useRouter();
  const [newWorkerName, setNewWorkerName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function runAction(action: "assign_replacement" | "decline_replacement") {
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, assignedWorkerName: newWorkerName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");

      setSuccess(data.message);
      setNewWorkerName("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4">
      <p className="text-sm font-semibold text-amber-950">Free Replacement Request</p>
      <p className="mt-1 text-xs text-amber-900">
        The customer has requested a complimentary professional replacement. Assign a new
        professional to continue the service at no additional charge.
      </p>

      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-gray-600">Current Professional</dt>
          <dd className="font-medium">{currentWorkerName || "—"}</dd>
        </div>
        <div>
          <dt className="text-gray-600">Replacements Used</dt>
          <dd className="font-medium">{replacementCount}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-gray-600">Customer Reason</dt>
          <dd className="font-medium">{replacementReason}</dd>
        </div>
      </dl>

      <div className="mt-4">
        <label className="mb-1 block text-xs font-medium text-gray-700">
          New Professional Name
        </label>
        <Input
          placeholder="Enter replacement professional name"
          value={newWorkerName}
          onChange={(e) => setNewWorkerName(e.target.value)}
        />
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {success && <p className="mt-2 text-sm text-emerald-700">{success}</p>}

      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          size="sm"
          onClick={() => runAction("assign_replacement")}
          disabled={loading || !newWorkerName.trim()}
        >
          Assign Replacement Professional
        </Button>
        <Button
          size="sm"
          variant="danger"
          onClick={() => runAction("decline_replacement")}
          disabled={loading}
        >
          Decline Request
        </Button>
      </div>
    </div>
  );
}
