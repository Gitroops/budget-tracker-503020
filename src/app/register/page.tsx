import type { Metadata } from "next";
import { AuthShell } from "@/components/AuthShell";
import { RegisterForm } from "@/components/RegisterForm";

export const metadata: Metadata = {
  title: "Daftar | Kas 50/30/20",
  description: "Buat akun Kas 50/30/20 baru untuk menyimpan profil Anda.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Buat Akun Baru"
      subtitle="Daftar dengan nama lengkap, email, dan kata sandi."
      footerText="Sudah punya akun?"
      footerLinkLabel="Masuk di sini"
      footerLinkHref="/login"
    >
      <RegisterForm />
    </AuthShell>
  );
}
