"use client";

import { useState } from "react";
import { MapPin, CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LAUNCH_NOTIFY_MESSAGES } from "@/lib/constants";
import { isPatnaCity, normalizeCityInput } from "@/lib/city-gate";

export function HomepageCityCheck() {
  const [city, setCity] = useState("");
  const [checkedCity, setCheckedCity] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [checked, setChecked] = useState(false);

  function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    const trimmed = city.trim();
    if (!trimmed) {
      setError("Please enter a city name.");
      setChecked(false);
      return;
    }
    setCheckedCity(normalizeCityInput(trimmed));
    setChecked(true);
  }

  async function handleNotify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/launch-waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "HOMEPAGE",
          city: checkedCity,
          name: name.trim(),
          mobile,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save your request.");

      setSuccess(LAUNCH_NOTIFY_MESSAGES.homepageSuccess(checkedCity));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const isLive = checked && isPatnaCity(checkedCity);
  const isComingSoon = checked && !isPatnaCity(checkedCity);

  return (
    <div className="mt-6 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm md:p-5">
      <div className="flex items-start gap-3">
        <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
        <div className="flex-1">
          <p className="font-semibold text-white">{LAUNCH_NOTIFY_MESSAGES.homepageTitle}</p>
          <p className="mt-1 text-sm text-amber-100/90">{LAUNCH_NOTIFY_MESSAGES.homepageSubtitle}</p>
        </div>
      </div>

      {!success && (
        <form onSubmit={handleCheck} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setChecked(false);
              setError("");
            }}
            placeholder="Enter your city"
            className="border-white/20 bg-white/95 text-gray-900 placeholder:text-gray-400"
            required
          />
          <Button type="submit" className="shrink-0 bg-amber-500 hover:bg-amber-600">
            Check Availability
          </Button>
        </form>
      )}

      {isLive && !success && (
        <div className="mt-4 rounded-xl border border-emerald-300/40 bg-emerald-500/20 p-4">
          <div className="flex gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-200" />
            <div>
              <p className="font-semibold text-emerald-50">{LAUNCH_NOTIFY_MESSAGES.homepageLiveTitle}</p>
              <p className="mt-1 text-sm text-emerald-100">{LAUNCH_NOTIFY_MESSAGES.homepageLiveBody}</p>
              <Link href="/login/customer" className="mt-3 inline-flex">
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">
                  Book a Service in Patna
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {isComingSoon && !success && (
        <div className="mt-4 rounded-xl border border-white/20 bg-slate-900/40 p-4">
          <p className="font-semibold text-amber-50">
            {LAUNCH_NOTIFY_MESSAGES.homepageComingSoonTitle(checkedCity)}
          </p>
          <p className="mt-1 text-sm text-amber-100/90">{LAUNCH_NOTIFY_MESSAGES.homepageComingSoonBody}</p>

          <form onSubmit={handleNotify} className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-amber-100">Your Name</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="border-white/20 bg-white/95 text-gray-900"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-amber-100">Mobile Number</label>
              <Input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                placeholder="9876543210"
                className="border-white/20 bg-white/95 text-gray-900"
                required
                minLength={10}
                maxLength={10}
              />
            </div>
            {error && <p className="text-xs text-red-300">{error}</p>}
            <Button
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-600"
              disabled={loading || mobile.length !== 10 || !name.trim()}
            >
              {loading ? "Saving..." : LAUNCH_NOTIFY_MESSAGES.submit}
            </Button>
          </form>
        </div>
      )}

      {success && (
        <div className="mt-4 flex gap-3 rounded-xl border border-emerald-300/40 bg-emerald-500/20 p-4 text-sm text-emerald-50">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-200" />
          <p>{success}</p>
        </div>
      )}

      {error && !isComingSoon && !success && (
        <p className="mt-2 text-xs text-red-300">{error}</p>
      )}
    </div>
  );
}
