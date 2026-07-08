import { BadgeCheck, ShieldCheck, Star, UserCheck } from "lucide-react";
import {
  VERIFICATION_ASSURANCES,
  VERIFICATION_PILLARS,
  VERIFIED_PROFESSIONALS_DESCRIPTION,
  VERIFIED_PROFESSIONALS_EYEBROW,
  VERIFIED_PROFESSIONALS_HEADLINE,
} from "@/lib/constants";

const pillarIcons = [UserCheck, BadgeCheck, ShieldCheck, Star];

export function VerifiedProfessionalsSection() {
  return (
    <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-16 text-white">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-amber-300">
            {VERIFIED_PROFESSIONALS_EYEBROW}
          </p>
          <h2 className="mt-3 text-3xl font-bold md:text-4xl">{VERIFIED_PROFESSIONALS_HEADLINE}</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300 md:text-lg">
            {VERIFIED_PROFESSIONALS_DESCRIPTION}
          </p>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {VERIFICATION_ASSURANCES.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-amber-50"
            >
              <BadgeCheck className="h-4 w-4 text-amber-400" />
              {item}
            </span>
          ))}
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VERIFICATION_PILLARS.map((pillar, index) => {
            const Icon = pillarIcons[index] || ShieldCheck;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm"
              >
                <div className="inline-flex rounded-xl bg-amber-500/20 p-3 text-amber-300">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{pillar.description}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-6 py-5 text-center">
          <p className="text-sm font-medium text-amber-100 md:text-base">
            Your safety is not optional at Nestro. From assignment to completion, every step is
            monitored, verified, and backed by our support team.
          </p>
        </div>
      </div>
    </section>
  );
}
