"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { CEMENT_BRANDS } from "@/lib/constants";
import { getMaterialNotesLabel, getMaterialNotesPlaceholder } from "@/lib/material-order-form";
import { MATERIAL_QUOTE_WINDOW_MINUTES } from "@/lib/material-order-utils";
import type { ConstructionMaterialItem } from "@/lib/catalog";

type BookMaterialButtonProps = {
  material: ConstructionMaterialItem;
  defaultAddress?: string;
};

export function BookMaterialButton({ material, defaultAddress = "" }: BookMaterialButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState(defaultAddress);
  const [notes, setNotes] = useState("");
  const [materialBrand, setMaterialBrand] = useState("");
  const [open, setOpen] = useState(false);
  const isCement = material.slug === "cement";
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleQuoteRequest() {
    setError("");
    setMessage("");

    if (!deliveryAddress.trim()) {
      setError("Please enter the delivery address for your construction material.");
      return;
    }

    if (isCement && !materialBrand) {
      setError("Please select a cement brand (JSW, JK, ACC, or Ultratech).");
      return;
    }

    if (!notes.trim()) {
      setError("Please enter the quantity required — trucks, bags/bori, tons, or number of bricks.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/material-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          materialSlug: material.slug,
          deliveryAddress,
          notes,
          materialBrand: isCement ? materialBrand : null,
        }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Quote request failed");

      setMessage(
        data.message ||
          `Quote request submitted. Your official rate quote will arrive within ${MATERIAL_QUOTE_WINDOW_MINUTES} minutes.`
      );
      setOpen(false);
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
          Request Material Quote
        </Button>
      ) : (
        <Card className="mt-3 border-stone-200 bg-stone-50/70 p-4">
          <p className="text-sm font-semibold text-gray-900">{material.name}</p>
          <p className="mt-1 text-xs text-gray-600">
            Submit your site details to receive an official Nestro rate quote within{" "}
            {MATERIAL_QUOTE_WINDOW_MINUTES} minutes.
          </p>

          <div className="mt-3 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Delivery Address <span className="text-red-500">*</span>
              </label>
              <Textarea
                rows={2}
                placeholder="Full site address for material delivery"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                required
              />
            </div>

            {isCement && (
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Cement Brand (Bori) <span className="text-red-500">*</span>
                </label>
                <select
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  value={materialBrand}
                  onChange={(e) => setMaterialBrand(e.target.value)}
                  required
                >
                  <option value="">Select cement brand</option>
                  {CEMENT_BRANDS.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                {getMaterialNotesLabel(material.slug)} <span className="text-red-500">*</span>
              </label>
              <Textarea
                rows={3}
                placeholder={getMaterialNotesPlaceholder(material.slug)}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                required
              />
              <p className="mt-1 text-xs text-gray-500">
                Mention exact quantity — e.g. trucks for gitti/balu, bags/bori for cement, company brand
                details if needed.
              </p>
            </div>
          </div>

          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Button size="sm" className="w-full sm:w-auto" onClick={handleQuoteRequest} disabled={loading}>
              {loading ? "Submitting..." : "Get Quote"}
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
