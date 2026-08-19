import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";

export const metadata = {
  title: "Acesso administrativo",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F5F7FA]">
      <div className="absolute -top-24 -left-16 h-80 w-80 rounded-full bg-brand-blue/20 blur-3xl" />
      <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-accent-yellow/30 blur-3xl" />
      <div className="relative mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-10">
        <div className="rounded-[2rem] border border-white/80 bg-white/90 p-8 shadow-[var(--shadow-card-md)] backdrop-blur">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo/logo-colegio-site.webp" alt="Colégio Ômega" className="mx-auto mb-6 h-12 w-auto" />
          <h1 className="font-display text-center text-2xl font-extrabold">Área privada</h1>
          <p className="mt-1 mb-6 text-center text-sm text-slate-text">
            Entre para gerenciar a página de links.
          </p>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
