import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, LogOut } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { AccountProfileForm } from "@/components/AccountProfileForm";
import { DeleteAccountSection } from "@/components/DeleteAccountSection";
import { formatDateID } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Akun Saya | Kas 50/30/20",
  description: "Kelola profil akun Kas 50/30/20 Anda.",
};


async function AccountContent() {
  await connection();
  if (!getSupabaseConfig()) {
    redirect("/login?error=config");
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  let profile: {
    email: string;
    fullName: string | null;
    createdAt: Date;
  } | null = null;
  let profileError = false;

  try {
    profile = await prisma.profile.findUnique({
      where: { id: user.id },
      select: { email: true, fullName: true, createdAt: true },
    });
  } catch (error) {
    console.error("AccountPage profile lookup error:", error);
    profileError = true;
  }

  const displayEmail = profile?.email ?? user.email ?? "";
  const metadataName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "";
  const displayName = profile?.fullName ?? metadataName;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-[var(--line)] pb-4 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--ink)] sm:text-2xl">
              Profil Akun
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Kelola informasi identitas akun Anda.
            </p>
          </div>
          {profile?.createdAt && (
            <p className="text-xs text-[var(--ink-muted)] tabular-nums">
              Terdaftar {formatDateID(profile.createdAt)}
            </p>
          )}
        </div>

        {profileError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[#e6d1b3] bg-[#f8f1e6] px-3.5 py-2.5 text-xs font-medium text-[#7c490d]"
          >
            Data profil dari database belum dapat dimuat. Pastikan migrasi tabel{" "}
            <code className="font-mono">profiles</code> sudah dijalankan.
          </div>
        )}

        <div className="mt-5">
          <AccountProfileForm
            key={displayName}
            email={displayEmail}
            initialFullName={displayName}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h2 className="text-sm font-semibold text-[var(--ink)]">
            Sesi Masuk
          </h2>
          <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
            Keluar dari akun Anda di perangkat ini.
          </p>
        </div>

        <form action={logoutAction}>
          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#e7c9c9] bg-[var(--danger-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--danger)] transition-colors hover:bg-[#fad8d8] sm:w-auto"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </form>
      </div>

      <DeleteAccountSection email={displayEmail} />
    </div>
  );
}

function AccountSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat profil akun">
      <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="h-7 w-40 animate-pulse rounded bg-[var(--surface-muted)]" />
        <div className="mt-2 h-4 w-64 animate-pulse rounded bg-[var(--surface-muted)]" />
        <div className="mt-6 space-y-4">
          <div className="h-11 w-full animate-pulse rounded-lg bg-[var(--surface-muted)]" />
          <div className="h-11 w-full animate-pulse rounded-lg bg-[var(--surface-muted)]" />
          <div className="h-11 w-32 animate-pulse rounded-lg bg-[var(--surface-muted)]" />
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--paper)]">
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Kas 50/30/20</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Suspense fallback={<AccountSkeleton />}>
          <AccountContent />
        </Suspense>
      </main>
    </div>
  );
}
