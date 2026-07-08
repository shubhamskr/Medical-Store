import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Hammer,
  HardHat,
  Headphones,
  Mail,
  Package,
  Paintbrush,
  Phone,
  Plug,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ServiceRatingDisplay } from "@/components/home/service-rating-display";
import { VerifiedProfessionalsSection } from "@/components/home/verified-professionals-section";
import { getServiceRatingSummaries } from "@/lib/service-ratings";
import { getRecentMaterialReviews, getRecentServiceReviews } from "@/lib/reviews";
import { HomepageReviewsSection } from "@/components/home/homepage-reviews-section";
import { HomepageCityCheck } from "@/components/home/homepage-city-check";
import { getActiveConstructionMaterials } from "@/lib/catalog";
import {
  APP_NAME,
  APP_TAGLINE,
  CONSTRUCTION_MATERIALS_ASSURANCES,
  CONSTRUCTION_MATERIALS_DEALER_NOTE,
  CONSTRUCTION_MATERIALS_DESCRIPTION,
  CONSTRUCTION_MATERIALS_EYEBROW,
  CONSTRUCTION_MATERIALS_HEADLINE,
  CONSTRUCTION_MATERIALS_SLOGAN,
  FREE_REPLACEMENT_DESCRIPTION,
  FREE_REPLACEMENT_SLOGAN,
  FREE_REPLACEMENT_STEPS,
  SERVICES,
  SUPPORT_EMAIL,
  SUPPORT_EMAIL_LABEL,
  SUPPORT_EMAIL_RESPONSE,
  SUPPORT_PHONE,
  SUPPORT_PHONE_HOURS,
  SUPPORT_PHONE_LABEL,
  SUPPORT_SECTION_DESCRIPTION,
  SUPPORT_SECTION_EYEBROW,
  SUPPORT_SECTION_TITLE,
} from "@/lib/constants";

export const dynamic = "force-dynamic";

const serviceIcons: Record<string, typeof Plug> = {
  electrician: Plug,
  plumber: Wrench,
  "home-builder": HardHat,
  "house-plumber": Hammer,
  "tile-worker": Sparkles,
  painter: Paintbrush,
  "putty-worker": Hammer,
  "marble-installer": Sparkles,
};

export default async function HomePage() {
  const [ratedServices, materials, serviceReviews, materialReviews] = await Promise.all([
    getServiceRatingSummaries(),
    getActiveConstructionMaterials(),
    getRecentServiceReviews(6),
    getRecentMaterialReviews(6),
  ]);
  const topServices = ratedServices.filter((s) => s.averageRating !== null).slice(0, 4);
  const heroServices = topServices.length > 0 ? topServices : SERVICES.slice(0, 4).map((s) => ({
    ...s,
    averageRating: null,
    reviewCount: 0,
  }));

  return (
    <>
      <Header />
      <main>
        <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-amber-900 text-white">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:gap-10 sm:py-16 md:grid-cols-2 md:items-center">
            <div>
              <p className="mb-3 inline-flex rounded-full bg-white/10 px-3 py-1 text-sm font-medium">
                Construction & Home Services
              </p>
              <h1 className="text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">{APP_NAME}</h1>
              <p className="mt-4 text-base text-amber-100 sm:text-lg">{APP_TAGLINE}</p>
              <p className="mt-4 inline-flex max-w-full items-start gap-2 rounded-xl border border-amber-400/40 bg-amber-500/20 px-3 py-2 text-xs font-semibold leading-snug text-amber-50 sm:items-center sm:px-4 sm:py-2 sm:text-sm md:text-base">
                <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
                {FREE_REPLACEMENT_SLOGAN}
              </p>

              <HomepageCityCheck />

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href="/login/customer" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full bg-amber-500 hover:bg-amber-600 sm:w-auto">
                    Book a Service
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full border-white text-white hover:bg-white/10 sm:w-auto">
                    Login Portal
                  </Button>
                </Link>
              </div>
            </div>
            <Card className="border-0 bg-white/95 text-gray-900">
              <p className="font-semibold">
                {topServices.length > 0 ? "Top Rated Services" : "Popular Services"}
              </p>
              <div className="mt-4 space-y-3 text-sm">
                {heroServices.map((service) => (
                  <div key={service.slug} className="rounded-lg bg-gray-50 px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">{service.name}</span>
                      {service.averageRating !== null && (
                        <span className="shrink-0 font-semibold text-amber-700">
                          {service.averageRating.toFixed(1)}/5
                        </span>
                      )}
                    </div>
                    <div className="mt-1">
                      <ServiceRatingDisplay
                        averageRating={service.averageRating}
                        reviewCount={service.reviewCount}
                        size="sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>

        <section className="border-y border-emerald-200 bg-emerald-50">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-8 text-center md:flex-row md:justify-between md:text-left">
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
              <div className="shrink-0 rounded-2xl bg-emerald-600 p-3 text-white">
                <RefreshCw className="h-8 w-8" />
              </div>
              <div className="text-center sm:text-left">
                <p className="text-lg font-bold leading-snug text-emerald-950 sm:text-2xl md:text-3xl">
                  {FREE_REPLACEMENT_SLOGAN}
                </p>
                <p className="mt-1 text-sm text-emerald-800 md:text-base">
                  {FREE_REPLACEMENT_DESCRIPTION}
                </p>
                <ol className="mt-4 space-y-2 text-left text-sm text-emerald-900">
                  {FREE_REPLACEMENT_STEPS.map((step, index) => (
                    <li key={step} className="flex gap-2">
                      <span className="font-semibold">{index + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            <Link href="/login/customer" className="w-full shrink-0 sm:w-auto">
              <Button size="lg" className="w-full bg-emerald-600 hover:bg-emerald-700 sm:w-auto">
                Book With Confidence
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>

        <section className="border-y border-stone-200 bg-stone-50">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <div className="flex flex-col gap-10 lg:flex-row lg:items-center">
              <div className="lg:flex-1">
                <p className="text-sm font-semibold uppercase tracking-wider text-amber-700">
                  {CONSTRUCTION_MATERIALS_EYEBROW}
                </p>
                <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
                  {CONSTRUCTION_MATERIALS_HEADLINE}
                </h2>
                <p className="mt-2 text-lg font-semibold text-amber-800">{CONSTRUCTION_MATERIALS_SLOGAN}</p>
                <p className="mt-4 max-w-2xl text-gray-600">{CONSTRUCTION_MATERIALS_DESCRIPTION}</p>
                <p className="mt-3 max-w-2xl text-sm text-stone-700">{CONSTRUCTION_MATERIALS_DEALER_NOTE}</p>
                <ul className="mt-6 space-y-3">
                  {CONSTRUCTION_MATERIALS_ASSURANCES.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-gray-700">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/login/customer" className="mt-8 inline-block w-full sm:w-auto">
                  <Button size="lg" className="w-full bg-stone-900 hover:bg-stone-800 sm:w-auto">
                    Request Material Quote
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>

              <div className="grid flex-1 gap-4 sm:grid-cols-2">
                {(materials.length > 0 ? materials.slice(0, 4) : []).map((material) => (
                  <Card key={material.slug} className="overflow-hidden p-0">
                    <div className="relative h-28 bg-stone-100">
                      <Image
                        src={material.imageUrl}
                        alt={material.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 50vw, 25vw"
                      />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-stone-600" />
                        <h3 className="font-semibold text-gray-900">{material.name}</h3>
                      </div>
                      <p className="mt-2 line-clamp-2 text-xs text-gray-600">{material.description}</p>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10 sm:py-16">
          <h2 className="text-center text-2xl font-bold text-gray-900 sm:text-3xl">Our Services</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-gray-600">
            Sorted by customer ratings — highest to lowest. Each rating reflects verified feedback
            from completed service requests.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ratedServices.map((service, index) => {
              const Icon = serviceIcons[service.slug] || Wrench;
              return (
                <Card key={service.slug}>
                  <div className="flex items-start justify-between gap-2">
                    <Icon className="h-8 w-8 shrink-0 text-amber-600" />
                    {service.averageRating !== null && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                        #{index + 1}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-4 font-semibold text-gray-900">{service.name}</h3>
                  <p className="mt-2 text-sm text-gray-600">{service.description}</p>
                  <div className="mt-4 border-t border-gray-100 pt-3">
                    <ServiceRatingDisplay
                      averageRating={service.averageRating}
                      reviewCount={service.reviewCount}
                    />
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        <VerifiedProfessionalsSection />

        <HomepageReviewsSection
          title="Home Service Reviews"
          subtitle="Verified feedback from customers who completed service requests with Nestro."
          reviews={serviceReviews}
        />

        <HomepageReviewsSection
          title="Construction Material Reviews"
          subtitle="What customers say about Nestro Build Supply deliveries and site support."
          reviews={materialReviews}
        />

        <section className="mx-auto max-w-6xl px-4 py-10 sm:py-16">
          <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-amber-900 p-6 text-white shadow-xl sm:p-8 md:p-12">
            <div className="flex flex-col items-center text-center md:flex-row md:items-start md:text-left">
              <div className="rounded-2xl bg-white/10 p-4">
                <Headphones className="h-10 w-10 text-amber-300" />
              </div>
              <div className="mt-6 md:mt-0 md:ml-8 md:flex-1">
                <p className="text-sm font-medium uppercase tracking-wider text-amber-200">
                  {SUPPORT_SECTION_EYEBROW}
                </p>
                <h2 className="mt-2 text-3xl font-bold md:text-4xl">{SUPPORT_SECTION_TITLE}</h2>
                <p className="mt-3 max-w-xl text-amber-100">{SUPPORT_SECTION_DESCRIPTION}</p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <a
                    href={`tel:${SUPPORT_PHONE}`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-base font-semibold text-white transition hover:bg-amber-600"
                  >
                    <Phone className="h-5 w-5" />
                    Call {SUPPORT_PHONE}
                  </a>
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="inline-flex w-full items-center justify-center gap-2 break-all rounded-xl border border-white/30 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20 sm:w-auto sm:px-6 sm:text-base"
                  >
                    <Mail className="h-5 w-5" />
                    {SUPPORT_EMAIL}
                  </a>
                </div>
              </div>
            </div>
            <div className="mt-8 grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-2">
              <div className="rounded-xl bg-white/5 px-5 py-4">
                <p className="text-sm text-amber-200">{SUPPORT_PHONE_LABEL}</p>
                <p className="mt-1 text-lg font-semibold">{SUPPORT_PHONE}</p>
                <p className="mt-1 text-xs text-amber-100/80">{SUPPORT_PHONE_HOURS}</p>
              </div>
              <div className="rounded-xl bg-white/5 px-5 py-4">
                <p className="text-sm text-amber-200">{SUPPORT_EMAIL_LABEL}</p>
                <p className="mt-1 text-lg font-semibold">{SUPPORT_EMAIL}</p>
                <p className="mt-1 text-xs text-amber-100/80">{SUPPORT_EMAIL_RESPONSE}</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
