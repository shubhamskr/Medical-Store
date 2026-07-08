"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";

export function AdminSupportReply({
  ticketId,
  canReply,
}: {
  ticketId: string;
  canReply: boolean;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!canReply) return null;

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`/api/support/${ticketId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send reply");

      setMessage("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleReply} className="mt-4 rounded-xl border border-amber-200 bg-amber-50/60 p-4">
      <label className="block text-sm font-semibold text-gray-900">Admin Reply</label>
      <Textarea
        className="mt-2"
        rows={3}
        placeholder="Write your response to the customer"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        required
      />
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <Button size="sm" className="mt-3" disabled={loading}>
        {loading ? "Sending..." : "Send Reply"}
      </Button>
    </form>
  );
}
