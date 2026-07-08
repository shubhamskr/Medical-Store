import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WorkerNav } from "@/components/layout/worker-nav";
import { Card } from "@/components/ui/card";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GENDER_LABELS, SERVICES, WORKER_STATUS_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

function tradeLabel(slug: string) {
  return SERVICES.find((s) => s.slug === slug)?.name ?? slug;
}

export default async function WorkerAboutPage() {
  const session = await getSession();

  let worker = null;

  try {
    if (session?.userId) {
      worker = await prisma.worker.findUnique({ where: { id: session.userId } });
    }
  } catch (error) {
    console.error("worker about error:", error);
  }

  return (
    <>
      <Header
        user={
          session
            ? {
                mobile: session.mobile,
                role: session.role,
                firstName: session.firstName,
                lastName: session.lastName,
              }
            : null
        }
      />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <WorkerNav />

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">About</h1>
          <p className="mt-1 text-gray-600">Your registered Nestro Expert profile</p>
        </div>

        {worker ? (
          <Card>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-gray-500">Professional ID</dt>
                <dd className="font-medium text-emerald-700">{worker.workerNumber}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Status</dt>
                <dd className="font-medium">{WORKER_STATUS_LABELS[worker.status]}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Full Name</dt>
                <dd className="font-medium">
                  {worker.firstName} {worker.lastName}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Gender</dt>
                <dd className="font-medium">{GENDER_LABELS[worker.gender]}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Mobile</dt>
                <dd className="font-medium">{worker.mobile}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Email</dt>
                <dd className="font-medium">
                  {worker.email || "—"}
                  {worker.email && worker.emailVerified && (
                    <span className="ml-2 text-emerald-600">(Verified)</span>
                  )}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-gray-500">Permanent Address</dt>
                <dd className="font-medium">{worker.address}</dd>
              </div>
              <div>
                <dt className="text-gray-500">City / Service Area</dt>
                <dd className="font-medium">{worker.city}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Pincode</dt>
                <dd className="font-medium">{worker.pincode || "—"}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Primary Trade</dt>
                <dd className="font-medium">{tradeLabel(worker.primaryTrade)}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Experience</dt>
                <dd className="font-medium">
                  {worker.experienceYears != null ? `${worker.experienceYears} years` : "—"}
                </dd>
              </div>
              {worker.skills.length > 0 && (
                <div className="sm:col-span-2">
                  <dt className="text-gray-500">Additional Skills</dt>
                  <dd className="font-medium">{worker.skills.map(tradeLabel).join(", ")}</dd>
                </div>
              )}
              {worker.bio && (
                <div className="sm:col-span-2">
                  <dt className="text-gray-500">About</dt>
                  <dd className="font-medium">{worker.bio}</dd>
                </div>
              )}
              {worker.idProofType && (
                <div>
                  <dt className="text-gray-500">ID Proof</dt>
                  <dd className="font-medium">{worker.idProofType}</dd>
                </div>
              )}
              {worker.idProofNumber && (
                <div>
                  <dt className="text-gray-500">ID Number</dt>
                  <dd className="font-medium">{worker.idProofNumber}</dd>
                </div>
              )}
              {worker.bankAccountName && (
                <div>
                  <dt className="text-gray-500">Bank Account Name</dt>
                  <dd className="font-medium">{worker.bankAccountName}</dd>
                </div>
              )}
              {worker.bankAccountNumber && (
                <div>
                  <dt className="text-gray-500">Bank Account Number</dt>
                  <dd className="font-medium">{worker.bankAccountNumber}</dd>
                </div>
              )}
              {worker.bankIfsc && (
                <div>
                  <dt className="text-gray-500">IFSC</dt>
                  <dd className="font-medium">{worker.bankIfsc}</dd>
                </div>
              )}
            </dl>
            <p className="mt-6 text-xs text-gray-500">
              Profile field updates will be available in a future release. Contact Nestro support if
              you need to change your registered details.
            </p>
          </Card>
        ) : null}
      </main>
      <Footer />
    </>
  );
}
