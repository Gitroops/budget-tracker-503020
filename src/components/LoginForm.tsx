"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { loginAction } from "@/actions/auth";
import type { AuthActionState } from "@/lib/auth-validation";

const INITIAL_STATE: AuthActionState = {};

export function LoginForm({ configWarning }: { configWarning?: boolean }) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE
  );
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {configWarning && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-[#e6d1b3] bg-[#f8f1e6] px-3.5 py-3 text-xs font-medium text-[#7c490d]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Konfigurasi Supabase belum lengkap. Tambahkan{" "}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di
            file <code className="font-mono">.env</code>.
          </span>
        </div>
      )}

      <div>
        <label
          htmlFor="login-email"
          className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
        >
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="nama@domain.com"
          className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] placeholder:text-[#6e6b63] focus:border-[var(--accent)]"
        />
        {state.fieldErrors?.email && (
          <p className="mt-1 text-xs text-[var(--danger)]">
            {state.fieldErrors.email[0]}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="login-password"
          className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
        >
          Kata Sandi
        </label>
        <div className="relative">
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="Masukkan kata sandi"
            className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] pl-3 pr-11 text-sm text-[var(--ink)] placeholder:text-[#6e6b63] focus:border-[var(--accent)]"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={
              showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
            }
            aria-pressed={showPassword}
            className="absolute right-1 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {state.fieldErrors?.password && (
          <p className="mt-1 text-xs text-[var(--danger)]">
            {state.fieldErrors.password[0]}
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

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
      >
        {isPending ? "Memproses..." : "Masuk"}
      </button>
    </form>
  );
}