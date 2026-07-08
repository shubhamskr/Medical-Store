import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WorkerNav } from "@/components/layout/worker-nav";
import { Card } from "@/components/ui/card";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SERVICES, WORKER_STATUS_DESCRIPTIONS, WORKER_STATUS_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

function tradeLabel(slug: string) {
  return SERVICES.find((s) => s.slug === slug)?.name ?? slug;
}

export default async function WorkerHomePage() {
  const session = await getSession();

  let worker = null;

  try {
    if (session?.userId) {
      worker = await prisma.worker.findUnique({ where: { id: session.userId } });
    }
  } catch (error) {
    console.error("worker home error:", error);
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
      <main className="mx-auto max-w-4xl px-4 py-8">
        <WorkerNav />

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome, {worker?.firstName || session?.firstName || "Nestro Expert"}
          </h1>
          <p className="mt-1 text-gray-600">Your Nestro Expert dashboard</p>
        </div>

        {worker && (
          <>
            <Card
              className={
                worker.status === "APPROVED"
                  ? "mb-6 border-emerald-200 bg-emerald-50"
                  : worker.status === "PENDING_APPROVAL" || worker.status === "PAUSED"
                    ? "mb-6 border-amber-200 bg-amber-50"
                    : "mb-6 border-red-200 bg-red-50"
              }
            >
              <p className="font-semibold text-gray-900">
                Profile Status: {WORKER_STATUS_LABELS[worker.status]}
              </p>
              <p className="mt-1 text-sm text-gray-700">
                {WORKER_STATUS_DESCRIPTIONS[worker.status]}
              </p>
            </Card>

            <Card>
              <h2 className="text-lg font-semibold text-gray-900">Professional Summary</h2>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-gray-500">Professional ID</dt>
                  <dd className="font-medium text-emerald-700">{worker.workerNumber}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Primary Trade</dt>
                  <dd className="font-medium">{tradeLabel(worker.primaryTrade)}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Service Area</dt>
                  <dd className="font-medium">{worker.city}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Mobile</dt>
                  <dd className="font-medium">{worker.mobile}</dd>
                </div>
              </dl>
            </Card>

            <Card className="mt-6">
              <h2 className="text-lg font-semibold text-gray-900">Assigned Service Requests</h2>
              <p className="mt-2 text-sm text-gray-600">
                {worker.status === "APPROVED"
                  ? "When Nestro admin assigns you to a customer request, it will appear here."
                  : "Service assignments will be available once your profile is approved by admin."}
              </p>
            </Card>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
