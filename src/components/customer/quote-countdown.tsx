"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MATERIAL_QUOTE_WINDOW_MINUTES } from "@/lib/material-order-utils";

function formatCountdown(ms: number) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function QuoteCountdown({
  deadlineAt,
  compact = false,
}: {
  deadlineAt: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [countdown, setCountdown] = useState("");

  useEffect(() => {
    const tick = () => {
      const remaining = new Date(deadlineAt).getTime() - Date.now();
      setCountdown(formatCountdown(remaining));
      if (remaining <= 0) router.refresh();
    };

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [deadlineAt, router]);

  if (Date.now() >= new Date(deadlineAt).getTime()) return null;

  return (
    <div
      className={
        compact
          ? "mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
          : "mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
      }
    >
      <p className="font-semibold">Quote in progress</p>
      <p className={compact ? "mt-0.5" : "mt-1"}>
        Official rate quote arriving in{" "}
        <span className="font-bold tabular-nums">{countdown || `${MATERIAL_QUOTE_WINDOW_MINUTES}:00`}</span>
      </p>
    </div>
  );
}
