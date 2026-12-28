import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Masuk | Kas 50/30/20",
  description: "Masuk ke akun Kas 50/30/20 untuk mengelola profil Anda.",
};

interface LoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

async function LoginFormSection({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  return <LoginForm configWarning={params.error === "config"} />;
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <AuthShell
      title="Masuk ke Akun"
      subtitle="Gunakan email dan kata sandi yang terdaftar."
      footerText="Belum punya akun?"
      footerLinkLabel="Daftar sekarang"
      footerLinkHref="/register"
    >
      <Suspense fallback={<LoginForm />}>
        <LoginFormSection searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
