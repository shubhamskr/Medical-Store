import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { AdminCatalogEditor } from "@/components/admin/admin-catalog-editor";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ADMIN_NAV } from "@/lib/admin-nav";

export const dynamic = "force-dynamic";

export default async function AdminCatalogPage() {
  const session = await getSession();

  let services: Awaited<ReturnType<typeof prisma.serviceCatalog.findMany>> = [];
  let materials: Awaited<ReturnType<typeof prisma.constructionMaterial.findMany>> = [];

  try {
    [services, materials] = await Promise.all([
      prisma.serviceCatalog.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.constructionMaterial.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);
  } catch (error) {
    console.error("admin catalog page error:", error);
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
            <h1 className="text-2xl font-bold">Rates & Catalog Management</h1>
            <p className="mt-1 text-gray-600">
              Update home service rates and construction material pricing visible to customers.
            </p>

            {services.length === 0 && materials.length === 0 ? (
              <p className="mt-6 text-sm text-gray-600">
                Catalog is empty. Run <code className="rounded bg-gray-100 px-1">npm run db:seed</code> to
                load default services and materials.
              </p>
            ) : (
              <div className="mt-6">
                <AdminCatalogEditor services={services} materials={materials} />
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
