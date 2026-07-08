import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { AdminHomepageRequests } from "@/components/admin/admin-homepage-requests";
import { AdminNotificationsBar } from "@/components/admin/admin-notifications-bar";
import { AdminMarkCityRequestsSeen } from "@/components/admin/admin-mark-city-requests-seen";
import { getSession } from "@/lib/auth";
import { listLaunchWaitlistEntries } from "@/lib/launch-waitlist-store";
import { ADMIN_NAV } from "@/lib/admin-nav";

export const dynamic = "force-dynamic";

function mapEntry(entry: {
  id: string;
  city: string;
  mobile: string;
  name: string | null;
  createdAt: Date;
}) {
  return {
    id: entry.id,
    city: entry.city,
    mobile: entry.mobile,
    name: entry.name,
    createdAt: entry.createdAt.toISOString(),
  };
}

export default async function AdminLaunchInterestPage() {
  const session = await getSession();

  let homepageEntries: Awaited<ReturnType<typeof listLaunchWaitlistEntries>> = [];

  try {
    homepageEntries = await listLaunchWaitlistEntries({ source: "HOMEPAGE" });
  } catch (error) {
    console.error("admin city requests page error:", error);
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
                name: "Admin",
              }
            : null
        }
      />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          <DashboardNav items={[...ADMIN_NAV]} title="Admin" />
          <div className="flex-1 min-w-0">
            <AdminNotificationsBar />
            <AdminMarkCityRequestsSeen requestIds={homepageEntries.map((entry) => entry.id)} />

            <h1 className="text-2xl font-bold">City Launch Requests</h1>
            <p className="mt-1 text-gray-600">
              People who checked service availability on the homepage and asked to be notified when
              Nestro launches in their city.
            </p>

            <AdminHomepageRequests entries={homepageEntries.map(mapEntry)} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
