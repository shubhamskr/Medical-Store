import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { Card } from "@/components/ui/card";
import { AdminWorkerActions } from "@/components/admin/admin-worker-actions";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GENDER_LABELS, SERVICES, WORKER_STATUS_LABELS } from "@/lib/constants";
import { ADMIN_NAV } from "@/lib/admin-nav";

export const dynamic = "force-dynamic";

function tradeLabel(slug: string) {
  return SERVICES.find((s) => s.slug === slug)?.name ?? slug;
}

export default async function AdminWorkersPage() {
  const session = await getSession();

  let workers: Awaited<ReturnType<typeof prisma.worker.findMany>> = [];

  try {
    workers = await prisma.worker.findMany({ orderBy: { createdAt: "desc" } });
  } catch (error) {
    console.error("admin workers page error:", error);
  }

  const pendingWorkers = workers.filter((w) => w.status === "PENDING_APPROVAL");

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
                name: "Admin",
              }
            : null
        }
      />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          <DashboardNav items={[...ADMIN_NAV]} title="Admin" />
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold">Registered Professionals</h1>
            <p className="mt-1 text-gray-600">
              Review Nestro Expert registrations and approve verified service experts
            </p>

            {pendingWorkers.length > 0 && (
              <Card className="mt-6 border-amber-200 bg-amber-50">
                <p className="text-sm font-semibold text-amber-900">
                  {pendingWorkers.length} professional profile(s) awaiting approval
                </p>
              </Card>
            )}

            {workers.length === 0 ? (
              <Card className="mt-6 text-center text-gray-600">
                No professionals have registered yet.
              </Card>
            ) : (
              <div className="mt-6 space-y-6">
                {workers.map((worker) => (
                  <div key={worker.id} id={`worker-${worker.id}`}>
                    <Card>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h2 className="text-lg font-semibold text-gray-900">
                            {worker.firstName} {worker.lastName}
                          </h2>
                          <p className="text-sm text-emerald-700">ID: {worker.workerNumber}</p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            worker.status === "APPROVED"
                              ? "bg-emerald-100 text-emerald-800"
                              : worker.status === "PAUSED"
                                ? "bg-amber-100 text-amber-800"
                                : worker.status === "SUSPENDED" || worker.status === "REJECTED"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {WORKER_STATUS_LABELS[worker.status]}
                        </span>
                      </div>

                      <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                          <dt className="text-gray-500">Mobile</dt>
                          <dd className="font-medium">{worker.mobile}</dd>
                        </div>
                        <div>
                          <dt className="text-gray-500">Email</dt>
                          <dd className="font-medium">{worker.email || "—"}</dd>
                        </div>
                        <div>
                          <dt className="text-gray-500">Gender</dt>
                          <dd className="font-medium">{GENDER_LABELS[worker.gender]}</dd>
                        </div>
                        <div>
                          <dt className="text-gray-500">Primary Trade</dt>
                          <dd className="font-medium">{tradeLabel(worker.primaryTrade)}</dd>
                        </div>
                        <div>
                          <dt className="text-gray-500">City / Service Area</dt>
                          <dd className="font-medium">{worker.city}</dd>
                        </div>
                        <div>
                          <dt className="text-gray-500">Experience</dt>
                          <dd className="font-medium">
                            {worker.experienceYears != null ? `${worker.experienceYears} years` : "—"}
                          </dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="text-gray-500">Address</dt>
                          <dd className="font-medium">{worker.address}</dd>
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
                      </dl>

                      <AdminWorkerActions workerId={worker.id} status={worker.status} />
                    </Card>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
