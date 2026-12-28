"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { updateProfileAction } from "@/actions/auth";
import type { AuthActionState } from "@/lib/auth-validation";

interface AccountProfileFormProps {
  email: string;
  initialFullName: string;
}

const INITIAL_STATE: AuthActionState = {};

export function AccountProfileForm({
  email,
  initialFullName,
}: AccountProfileFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div>
        <label
          htmlFor="account-email"
          className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
        >
          Email
        </label>
        <input
          id="account-email"
          type="email"
          value={email}
          disabled
          readOnly
          className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--paper)] px-3 text-sm text-[var(--ink-muted)]"
        />
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          Email digunakan untuk masuk ke akun dan tidak dapat diubah di sini.
        </p>
      </div>

      <div>
        <label
          htmlFor="account-full-name"
          className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
        >
          Nama Lengkap
        </label>
        <input
          id="account-full-name"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          defaultValue={initialFullName}
          placeholder="Nama lengkap Anda"
          className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] placeholder:text-[#6e6b63] focus:border-[var(--accent)]"
        />
        {state.fieldErrors?.fullName && (
          <p className="mt-1 text-xs text-[var(--danger)]">
            {state.fieldErrors.fullName[0]}
          </p>
        )}
      </div>

      {state.error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-[#e7c9c9] bg-[var(--danger-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--danger)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      )}

      {state.success && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2 rounded-lg border border-[#bfd7c7] bg-[#eaf2ed] px-3.5 py-2.5 text-xs font-medium text-[#14532d]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.success}</span>
        </div>
      )}

      <div className="pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60 sm:w-auto"
        >
          {isPending ? "Menyimpan..." : "Simpan Nama"}
        </button>
      </div>
    </form>
  );
}
