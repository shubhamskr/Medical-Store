"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { MOCK_OTP, NESTRO_EXPERT_PORTAL, SERVICES, WORKER_ID_PROOF_TYPES, LAUNCH_NOTIFY_MESSAGES } from "@/lib/constants";
import { isPatnaCity } from "@/lib/city-gate";
import {
  getIdProofRule,
  getIdProofValidationError,
  isIdProofType,
  normalizeIdProofNumber,
} from "@/lib/id-proof";
import { cn } from "@/lib/utils";

type Gender = "MALE" | "FEMALE";

export function WorkerRegisterForm() {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [primaryTrade, setPrimaryTrade] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [experienceYears, setExperienceYears] = useState("");
  const [idProofType, setIdProofType] = useState("");
  const [idProofNumber, setIdProofNumber] = useState("");
  const [bankAccountName, setBankAccountName] = useState("");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [bankIfsc, setBankIfsc] = useState("");
  const [bio, setBio] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailOtp, setEmailOtp] = useState("");
  const [showEmailOtp, setShowEmailOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function toggleSkill(slug: string) {
    setSkills((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  }

  async function sendEmailOtp() {
    if (!email.trim()) {
      setError("Please enter an email address or leave this field blank");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/worker-email-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Email OTP send failed");
      setShowEmailOtp(true);
      setEmailVerified(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyEmailOtp() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/worker-email-otp", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: emailOtp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Email OTP verify failed");
      setEmailVerified(true);
      setShowEmailOtp(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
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
    if (!primaryTrade) {
      setError("Please select your primary trade / skill");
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
    if (!idProofType || !isIdProofType(idProofType)) {
      setError("Please select your ID proof type");
      return;
    }
    const idProofError = getIdProofValidationError(idProofType, idProofNumber);
    if (idProofError) {
      setError(idProofError);
      return;
    }

    setLoading(true);
    try {
      const normalizedIdProofNumber = normalizeIdProofNumber(idProofType, idProofNumber);
      const res = await fetch("/api/auth/worker-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          address,
          city,
          pincode,
          primaryTrade,
          skills,
          experienceYears,
          idProofType,
          idProofNumber: normalizedIdProofNumber,
          bankAccountName,
          bankAccountNumber,
          bankIfsc,
          bio,
          email: email.trim() || null,
          gender,
          emailVerified: email.trim() ? emailVerified : false,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      router.push(data.redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  const idProofRule = idProofType && isIdProofType(idProofType) ? getIdProofRule(idProofType) : null;

  function handleIdProofTypeChange(value: string) {
    setIdProofType(value);
    setIdProofNumber("");
  }

  function handleIdProofNumberChange(value: string) {
    if (idProofType && isIdProofType(idProofType)) {
      setIdProofNumber(normalizeIdProofNumber(idProofType, value));
      return;
    }
    setIdProofNumber(value);
  }

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <Link href="/login/worker?mode=register" className="text-sm text-amber-700 hover:underline">
        ← Back
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-gray-900">{NESTRO_EXPERT_PORTAL.registerTitle}</h1>
      <p className="mt-2 text-sm text-gray-600">{NESTRO_EXPERT_PORTAL.registerTagline}</p>

      <form onSubmit={handleRegister} className="mt-6 space-y-8">
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
            Personal Information
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">First Name</label>
              <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Last Name</label>
              <Input value={lastName} onChange={(e) => setLastName(e.target.value)} required />
            </div>
          </div>
          <div className="mt-4">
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
                      ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                      : "border-gray-300 bg-white text-gray-700"
                  )}
                >
                  {value === "MALE" ? "Male" : "Female"}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700">Permanent Address</label>
              <Textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">City / Service Area</label>
              <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Patna" required />
              <p className="mt-1 text-xs text-gray-500">Registration is currently available in Patna only.</p>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Pincode <span className="text-gray-400">(optional)</span>
              </label>
              <Input
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                maxLength={6}
              />
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
            Professional Details
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Primary Trade / Skill</label>
              <Select value={primaryTrade} onChange={(e) => setPrimaryTrade(e.target.value)} required>
                <option value="">Select primary trade</option>
                {SERVICES.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Years of Experience <span className="text-gray-400">(optional)</span>
              </label>
              <Input
                type="number"
                min={0}
                max={60}
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Additional Skills <span className="text-gray-400">(optional)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {SERVICES.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => toggleSkill(s.slug)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition",
                    skills.includes(s.slug)
                      ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                      : "border-gray-300 text-gray-600"
                  )}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4">
            <label className="mb-1 block text-sm font-medium text-gray-700">
              About You / Work Summary <span className="text-gray-400">(optional)</span>
            </label>
            <Textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Briefly describe your experience, specializations, and service quality"
            />
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
            Identity Verification
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">ID Proof Type</label>
              <Select
                value={idProofType}
                onChange={(e) => handleIdProofTypeChange(e.target.value)}
                required
              >
                <option value="">Select ID type</option>
                {WORKER_ID_PROOF_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">ID Proof Number</label>
              <Input
                value={idProofNumber}
                onChange={(e) => handleIdProofNumberChange(e.target.value)}
                placeholder={idProofRule?.placeholder ?? "Enter ID number"}
                required
                disabled={!idProofType}
              />
              {idProofRule && (
                <p className="mt-1 text-xs text-gray-500">{idProofRule.hint}</p>
              )}
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
            Banking Details <span className="normal-case text-gray-400">(optional — can add later)</span>
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Bank Account Holder Name</label>
              <Input value={bankAccountName} onChange={(e) => setBankAccountName(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Bank Account Number</label>
              <Input
                value={bankAccountNumber}
                onChange={(e) => setBankAccountNumber(e.target.value.replace(/\D/g, ""))}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">IFSC Code</label>
              <Input value={bankIfsc} onChange={(e) => setBankIfsc(e.target.value.toUpperCase())} />
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Contact</h2>
          <div className="mt-4">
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
            <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-sm text-emerald-900">
                Development mode email OTP: <strong>{MOCK_OTP}</strong>
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <Input
                  value={emailOtp}
                  onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Email OTP"
                  className="min-w-0 flex-1"
                />
                <Button type="button" className="w-full shrink-0 sm:w-auto" onClick={verifyEmailOtp} disabled={loading}>
                  Confirm
                </Button>
              </div>
            </div>
          )}
        </section>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Submitting..." : "Submit Nestro Expert Profile"}
        </Button>
      </form>
    </Card>
  );
}
