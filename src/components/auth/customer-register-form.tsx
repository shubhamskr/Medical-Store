"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { MOCK_OTP, LAUNCH_NOTIFY_MESSAGES } from "@/lib/constants";
import { isPatnaCity } from "@/lib/city-gate";
import { cn } from "@/lib/utils";

type Gender = "MALE" | "FEMALE";

export function CustomerRegisterForm() {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailOtp, setEmailOtp] = useState("");
  const [showEmailOtp, setShowEmailOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendEmailOtp() {
    if (!email.trim()) {
      setError("Please enter an email address or leave this field blank");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/customer-email-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.code === "ALREADY_EXISTS") {
          setError(data.error);
          return;
        }
        throw new Error(data.error || "Email OTP send failed");
      }

      setShowEmailOtp(true);
      setEmailVerified(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyEmailOtp() {
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/customer-email-otp", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: emailOtp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Email OTP verify failed");

      setEmailVerified(true);
      setShowEmailOtp(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!gender) {
      setError("Please select a gender — Male or Female");
      return;
    }

    if (!isPatnaCity(city)) {
      setError(LAUNCH_NOTIFY_MESSAGES.patnaOnlyRegister);
      return;
    }

    if (email.trim() && !emailVerified) {
      setError("Please verify your email address before continuing");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/customer-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          city: cityCheck.canonical,
          address,
          email: email.trim() || null,
          gender,
          emailVerified: email.trim() ? emailVerified : false,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.code === "ALREADY_EXISTS") {
          setError(data.error);
          return;
        }
        throw new Error(data.error || "Registration failed");
      }

      router.push(data.redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="mx-auto w-full max-w-lg">
      <Link href="/login/customer?mode=register" className="text-sm text-amber-700 hover:underline">
        ← Back
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-gray-900">Customer Registration</h1>
      <p className="mt-2 text-sm text-gray-600">
        Your mobile number has been verified. Please complete your profile details.
      </p>

      <form onSubmit={handleRegister} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">First Name</label>
            <Input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="John"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Last Name</label>
            <Input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Smith"
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">City / Service Area</label>
          <Input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Patna"
            required
          />
          <p className="mt-1 text-xs text-gray-500">Registration is currently available in Patna only.</p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Address</label>
          <Textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter your full address"
            rows={3}
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">Gender</label>
          <div className="grid grid-cols-2 gap-3">
            {(["MALE", "FEMALE"] as Gender[]).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setGender(value)}
                className={cn(
                  "rounded-xl border px-4 py-3 text-sm font-medium transition",
                  gender === value
                    ? "border-amber-500 bg-amber-50 text-amber-900"
                    : "border-gray-300 bg-white text-gray-700 hover:border-amber-300"
                )}
              >
                {value === "MALE" ? "Male" : "Female"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Email <span className="text-gray-400">(optional)</span>
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailVerified(false);
                setShowEmailOtp(false);
              }}
              placeholder="email@example.com"
              className="min-w-0 flex-1"
            />
            {email.trim() && !emailVerified && (
              <Button type="button" variant="secondary" className="w-full shrink-0 sm:w-auto" onClick={sendEmailOtp} disabled={loading}>
                Verify
              </Button>
            )}
          </div>
          {emailVerified && (
            <p className="mt-1 text-sm text-emerald-600">Email verified successfully</p>
          )}
        </div>

        {showEmailOtp && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm text-amber-900">
              Development mode email OTP: <strong>{MOCK_OTP}</strong>
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <Input
                value={emailOtp}
                onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="Email OTP"
                maxLength={6}
                className="min-w-0 flex-1"
              />
              <Button type="button" className="w-full shrink-0 sm:w-auto" onClick={verifyEmailOtp} disabled={loading}>
                Confirm
              </Button>
            </div>
          </div>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Registering..." : "Complete Registration"}
        </Button>
      </form>
    </Card>
  );
}
