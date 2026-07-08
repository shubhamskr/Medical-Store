"use client";

import Link from "next/link";
import { HardHat, Shield, UserRound, Wrench } from "lucide-react";
import { Card } from "@/components/ui/card";
import { NESTRO_EXPERT_PORTAL } from "@/lib/constants";

const portals = [
  {
    href: "/login/customer",
    title: "Customer Login",
    description: "Sign in or register with mobile OTP verification",
    icon: UserRound,
    accent: "bg-blue-100 text-blue-700",
  },
  {
    href: "/login/worker",
    title: NESTRO_EXPERT_PORTAL.title,
    description: NESTRO_EXPERT_PORTAL.portalDescription,
    icon: Wrench,
    accent: "bg-emerald-100 text-emerald-700",
  },
  {
    href: "/login/admin",
    title: "Admin Login",
    description: "Secure OTP-based access for authorized administrators",
    icon: Shield,
    accent: "bg-slate-100 text-slate-700",
  },
];

export function LoginPortal() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500 text-white">
          <HardHat className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Nestro Login Portal</h1>
        <p className="mt-2 text-gray-600">Select your role to continue</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {portals.map((portal) => (
          <Link key={portal.href} href={portal.href}>
            <Card className="h-full transition hover:border-amber-300 hover:shadow-md">
              <div className={`inline-flex rounded-xl p-3 ${portal.accent}`}>
                <portal.icon className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-gray-900">{portal.title}</h2>
              <p className="mt-2 text-sm text-gray-600">{portal.description}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
