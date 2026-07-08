"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";

export function SupportFeedback({ ticketId }: { ticketId: string }) {
  const router = useRouter();
  const [showUnsatisfiedForm, setShowUnsatisfiedForm] = useState(false);
  const [followUpMessage, setFollowUpMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submitFeedback(satisfied: boolean) {
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch(`/api/support/${ticketId}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ satisfied, followUpMessage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit feedback");

      setSuccess(data.message);
      setShowUnsatisfiedForm(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return <p className="mt-4 text-sm text-emerald-700">{success}</p>;
  }

  return (
    <div className="mt-6 rounded-xl border border-gray-200 bg-white p-4">
      <p className="text-sm font-semibold text-gray-900">Was this response helpful?</p>
      <p className="mt-1 text-xs text-gray-600">
        If you are satisfied, you will be asked to rate the support before the ticket closes.
      </p>

      {!showUnsatisfiedForm ? (
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            size="sm"
            onClick={() => submitFeedback(true)}
            disabled={loading}
            className="gap-2"
          >
            <ThumbsUp className="h-4 w-4" />
            Satisfied
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowUnsatisfiedForm(true)}
            disabled={loading}
            className="gap-2"
          >
            <ThumbsDown className="h-4 w-4" />
            Not Satisfied
          </Button>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <Textarea
            rows={3}
            placeholder="Please explain what issue remains so our admin team can help further"
            value={followUpMessage}
            onChange={(e) => setFollowUpMessage(e.target.value)}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              size="sm"
              variant="secondary"
              className="w-full sm:w-auto"
              onClick={() => submitFeedback(false)}
              disabled={loading}
            >
              {loading ? "Sending..." : "Send to Admin"}
            </Button>
            <Button size="sm" variant="ghost" className="w-full sm:w-auto" onClick={() => setShowUnsatisfiedForm(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
