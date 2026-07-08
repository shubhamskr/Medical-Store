"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function OrderRating({
  orderId,
  workerName,
  label = "Rate Your Service Professional",
}: {
  orderId: string;
  workerName?: string | null;
  label?: string;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submitRating() {
    if (rating < 1) {
      setError("Please select a star rating.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await fetch(`/api/orders/${orderId}/rating`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, reviewText: reviewText.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit rating");

      setSuccess(data.message);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
        {success}
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
      <p className="text-sm font-semibold text-gray-900">{label}</p>
      {workerName && (
        <p className="mt-1 text-xs text-gray-600">
          Share your experience with {workerName}. Your review may appear on the Nestro homepage.
        </p>
      )}

      <div className="mt-3 flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            onClick={() => setRating(star)}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2 transition active:scale-95"
            aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
          >
            <Star
              className={cn(
                "h-7 w-7 sm:h-8 sm:w-8",
                (hover || rating) >= star ? "fill-amber-400 text-amber-400" : "text-gray-300"
              )}
            />
          </button>
        ))}
      </div>

      <div className="mt-3">
        <label className="mb-1 block text-xs font-medium text-gray-700">
          Write a review <span className="text-gray-400">(optional)</span>
        </label>
        <Textarea
          rows={2}
          placeholder="Tell others about your experience..."
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
        />
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <Button size="sm" className="mt-3 w-full sm:w-auto" onClick={submitRating} disabled={loading}>
        {loading ? "Submitting..." : "Submit Rating & Review"}
      </Button>
    </div>
  );
}
