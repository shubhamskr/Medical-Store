import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { LoginPortal } from "@/components/auth/login-portal";

export default function LoginPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl min-w-0 px-4 py-8 sm:py-12">
        <Suspense fallback={<div className="text-center">Loading...</div>}>
          <LoginPortal />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
