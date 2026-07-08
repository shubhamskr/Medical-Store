"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { CUSTOMER_AUTH_MESSAGES, CROSS_ROLE_AUTH_MESSAGES, CUSTOMER_PORTAL, MOCK_OTP } from "@/lib/constants";

type Step = "mobile" | "otp";
type AuthNotice = "NOT_REGISTERED" | "ALREADY_EXISTS" | "CROSS_ROLE" | null;

export function CustomerLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [step, setStep] = useState<Step>("mobile");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<AuthNotice>(null);

  function clearMessages() {
    setError("");
    setNotice(null);
  }

  function switchMode(nextMode: "login" | "register") {
    setMode(nextMode);
    setStep("mobile");
    clearMessages();
  }

  function showAuthNotice(code: "NOT_REGISTERED" | "ALREADY_EXISTS" | "CROSS_ROLE") {
    setNotice(code);
    setError("");
    setStep("mobile");
  }

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    clearMessages();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/customer-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ mobile, purpose: mode }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.code === "NOT_REGISTERED") {
          showAuthNotice("NOT_REGISTERED");
          return;
        }
        if (data.code === "ALREADY_EXISTS") {
          showAuthNotice("ALREADY_EXISTS");
          return;
        }
        if (data.code === "CROSS_ROLE_EXISTS") {
          showAuthNotice("CROSS_ROLE");
          return;
        }
        throw new Error(data.error || "Unable to send OTP. Please try again.");
      }

      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    clearMessages();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/customer-otp", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ mobile, otp, purpose: mode }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.code === "NOT_REGISTERED") {
          showAuthNotice("NOT_REGISTERED");
          return;
        }
        if (data.code === "ALREADY_EXISTS") {
          showAuthNotice("ALREADY_EXISTS");
          return;
        }
        if (data.code === "CROSS_ROLE_EXISTS") {
          showAuthNotice("CROSS_ROLE");
          return;
        }
        throw new Error(data.error || "Unable to sign in. Please check your OTP and try again.");
      }

      if (typeof data.redirectTo === "string" && data.redirectTo.startsWith("/register")) {
        window.location.assign(data.redirectTo);
        return;
      }

      router.push(data.redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const noticeContent =
    notice === "CROSS_ROLE"
      ? mode === "register"
        ? CROSS_ROLE_AUTH_MESSAGES.CUSTOMER_REGISTER_AS_EXPERT
        : CROSS_ROLE_AUTH_MESSAGES.CUSTOMER_LOGIN_AS_EXPERT
      : notice
        ? CUSTOMER_AUTH_MESSAGES[notice]
        : null;

  return (
    <Card className="mx-auto w-full max-w-md">
      <Link href="/login" className="text-sm text-amber-700 hover:underline">
        ← Back to login portal
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-gray-900">{CUSTOMER_PORTAL.loginTitle}</h1>
      <p className="mt-2 text-sm text-gray-600">{CUSTOMER_PORTAL.loginTagline}</p>

      <div className="mt-4 flex rounded-xl bg-gray-100 p-1">
        <button
          type="button"
          className={`min-h-11 flex-1 rounded-lg px-3 py-2.5 text-sm font-medium ${
            mode === "login" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"
          }`}
          onClick={() => switchMode("login")}
        >
          Login
        </button>
        <button
          type="button"
          className={`min-h-11 flex-1 rounded-lg px-3 py-2.5 text-sm font-medium ${
            mode === "register" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"
          }`}
          onClick={() => switchMode("register")}
        >
          Register
        </button>
      </div>

      {noticeContent && (
        <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <div className="flex gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
            <div className="flex-1">
              <p className="font-semibold text-blue-950">{noticeContent.title}</p>
              <p className="mt-1 text-sm text-blue-900">{noticeContent.message}</p>
              <Button
                type="button"
                size="sm"
                className="mt-3"
                onClick={() => {
                  if (notice === "CROSS_ROLE") {
                    router.push("/login/worker");
                    return;
                  }
                  const nextMode = notice === "NOT_REGISTERED" ? "register" : "login";
                  setNotice(null);
                  setError("");
                  setMode(nextMode);
                  setStep("mobile");
                }}
              >
                {noticeContent.action}
              </Button>
            </div>
          </div>
        </div>
      )}

      {step === "mobile" ? (
        <form onSubmit={sendOtp} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Mobile Number</label>
            <Input
              type="tel"
              placeholder="9876543210"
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
            {loading ? "Verifying..." : mode === "register" ? "Verify & Continue" : "Verify & Sign In"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={() => {
              setStep("mobile");
              clearMessages();
            }}
          >
            Change mobile number
          </Button>
        </form>
      )}

    </Card>
  );
}
