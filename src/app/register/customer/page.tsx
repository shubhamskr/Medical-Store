import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CustomerRegisterForm } from "@/components/auth/customer-register-form";

export default function CustomerRegisterPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl min-w-0 px-4 py-8 sm:py-12">
        <CustomerRegisterForm />
      </main>
      <Footer />
    </>
  );
}
