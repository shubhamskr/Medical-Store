import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CustomerNav } from "@/components/layout/customer-nav";
import { CustomerAboutPanel } from "@/components/customer/customer-about-panel";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CustomerAboutPage() {
  const session = await getSession();

  let customer = null;

  try {
    if (session?.userId) {
      customer = await prisma.customer.findUnique({ where: { id: session.userId } });
    }
  } catch (error) {
    console.error("customer about error:", error);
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
        <CustomerNav />

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">About</h1>
          <p className="mt-1 text-gray-600">Your account information and profile settings</p>
        </div>

        {customer ? (
          <CustomerAboutPanel
            profile={{
              customerNumber: customer.customerNumber,
              firstName: customer.firstName,
              lastName: customer.lastName,
              mobile: customer.mobile,
              email: customer.email,
              emailVerified: customer.emailVerified,
              gender: customer.gender,
              address: customer.address,
            }}
          />
        ) : null}
      </main>
      <Footer />
    </>
  );
}
