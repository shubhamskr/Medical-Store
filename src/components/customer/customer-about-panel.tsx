"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { GENDER_LABELS } from "@/lib/constants";

type Profile = {
  customerNumber: string;
  firstName: string;
  lastName: string;
  mobile: string;
  email: string | null;
  emailVerified: boolean;
  gender: string;
  address: string;
};

export function CustomerAboutPanel({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [address, setAddress] = useState(profile.address);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch("/api/customer/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, address }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update profile");

      setSuccess("Profile updated successfully.");
      setEditing(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  function handleCancel() {
    setFirstName(profile.firstName);
    setLastName(profile.lastName);
    setAddress(profile.address);
    setEditing(false);
    setError("");
  }

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">My Profile</h2>
          <p className="mt-1 text-sm text-gray-600">
            View your account details. You may update your name and address only.
          </p>
        </div>
        {!editing && (
          <Button size="sm" variant="outline" onClick={() => setEditing(true)} className="gap-2">
            <Pencil className="h-4 w-4" />
            Edit Profile
          </Button>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">First Name</label>
              <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Last Name</label>
              <Input value={lastName} onChange={(e) => setLastName(e.target.value)} required />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Address</label>
            <Textarea
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {success && <p className="text-sm text-emerald-700">{success}</p>}
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="submit" className="w-full sm:w-auto" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </Button>
            <Button type="button" variant="ghost" className="w-full sm:w-auto" onClick={handleCancel}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-gray-500">Customer ID</dt>
            <dd className="font-medium text-amber-700">{profile.customerNumber}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Full Name</dt>
            <dd className="font-medium">
              {profile.firstName} {profile.lastName}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">Mobile Number</dt>
            <dd className="font-medium">{profile.mobile}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Gender</dt>
            <dd className="font-medium">{GENDER_LABELS[profile.gender]}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Email Address</dt>
            <dd className="font-medium">
              {profile.email || "—"}
              {profile.email && profile.emailVerified && (
                <span className="ml-2 text-emerald-600">(Verified)</span>
              )}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-gray-500">Registered Address</dt>
            <dd className="font-medium">{profile.address}</dd>
          </div>
        </dl>
      )}
    </Card>
  );
}
