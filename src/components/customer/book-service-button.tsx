"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import type { CatalogServiceItem } from "@/lib/catalog";

type Service = CatalogServiceItem;

type BookServiceButtonProps = {
  service: Service;
  defaultAddress?: string;
};

function getMinDateTimeLocal() {
  const now = new Date();
  now.setMinutes(now.getMinutes() + 30);
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 16);
}

export function BookServiceButton({ service, defaultAddress = "" }: BookServiceButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [visitAddress, setVisitAddress] = useState(defaultAddress);
  const [preferredVisitAt, setPreferredVisitAt] = useState("");
  const [notes, setNotes] = useState("");
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleBook() {
    setError("");
    setMessage("");

    if (!visitAddress.trim()) {
      setError("Please enter the visit address where the professional should come.");
      return;
    }

    if (!preferredVisitAt) {
      setError("Please select your preferred visit date and time.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceSlug: service.slug,
          visitAddress,
          preferredVisitAt,
          notes,
        }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Booking failed");

      setMessage(
        data.message ||
          `Service request ${data.order.orderNumber} received. Our team is reviewing it and will update you shortly.`
      );
      setOpen(false);
      setNotes("");
      setPreferredVisitAt("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {!open ? (
        <Button size="sm" className="mt-3 w-full sm:w-auto" onClick={() => setOpen(true)}>
          Book Service
        </Button>
      ) : (
        <Card className="mt-3 border-amber-200 bg-amber-50/50">
          <p className="text-sm font-semibold text-gray-900">{service.name} — Service Request</p>
          <p className="mt-1 text-xs text-gray-600">
            Provide the visit address and preferred time. Your request will be sent to admin for
            approval.
          </p>

          <div className="mt-3 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Visit Address <span className="text-red-500">*</span>
              </label>
              <Textarea
                rows={2}
                placeholder="Enter the full address where the professional should visit"
                value={visitAddress}
                onChange={(e) => setVisitAddress(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Preferred Visit Date & Time <span className="text-red-500">*</span>
              </label>
              <Input
                type="datetime-local"
                min={getMinDateTimeLocal()}
                value={preferredVisitAt}
                onChange={(e) => setPreferredVisitAt(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Additional Notes <span className="text-gray-400">(optional)</span>
              </label>
              <Textarea
                rows={2}
                placeholder="Any special requirements or instructions"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Button size="sm" className="w-full sm:w-auto" onClick={handleBook} disabled={loading}>
              {loading ? "Submitting..." : "Submit Request"}
            </Button>
            <Button size="sm" variant="ghost" className="w-full sm:w-auto" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </Card>
      )}
      {message && <p className="mt-2 text-sm text-emerald-700">{message}</p>}
    </div>
  );
}
