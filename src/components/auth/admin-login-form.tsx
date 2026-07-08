"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ADMIN_MOBILE, MOCK_OTP } from "@/lib/constants";

type Step = "mobile" | "otp";

export function AdminLoginForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("mobile");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/admin-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "OTP send failed");
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/admin-otp", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "OTP verify failed");

      router.push(data.redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <Link href="/login" className="text-sm text-amber-700 hover:underline">
        ← Back to login portal
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-gray-900">Admin Login</h1>
      <p className="mt-2 text-sm text-gray-600">
        Access is restricted to authorized administrator mobile numbers only.
      </p>
      <p className="mt-2 rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-700">
        Development admin number: <strong>{ADMIN_MOBILE}</strong>
      </p>

      {step === "mobile" ? (
        <form onSubmit={sendOtp} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Admin Mobile</label>
            <Input
              type="tel"
              placeholder={ADMIN_MOBILE}
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
              required
              minLength={10}
              maxLength={10}
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Sending..." : "Send OTP"}
          </Button>
        </form>
      ) : (
        <form onSubmit={verifyOtp} className="mt-6 space-y-4">
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            Development mode: use OTP <strong>{MOCK_OTP}</strong>
          </p>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Enter OTP</label>
            <Input
              type="text"
              placeholder="6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              required
              minLength={6}
              maxLength={6}
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Verifying..." : "Verify & Login"}
          </Button>
          <Button type="button" variant="ghost" className="w-full" onClick={() => setStep("mobile")}>
            Change mobile number
          </Button>
        </form>
      )}
    </Card>
  );
}
