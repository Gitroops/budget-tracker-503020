"use client";

import { useActionState, useEffect, useState } from "react";
import { AlertCircle, Trash2, X } from "lucide-react";
import { deleteAccountAction } from "@/actions/auth";
import type { AuthActionState } from "@/lib/auth-validation";

const CONFIRM_KEYWORD = "HAPUS";
const INITIAL_STATE: AuthActionState = {};

export function DeleteAccountSection({ email }: { email: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [state, formAction, isPending] = useActionState(
    deleteAccountAction,
    INITIAL_STATE
  );

  const isConfirmed = confirmText.trim() === CONFIRM_KEYWORD;

  const handleClose = () => {
    if (isPending) return;
    setIsOpen(false);
    setConfirmText("");
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isPending) {
        setIsOpen(false);
        setConfirmText("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isPending]);

  return (
    <>
      <section
        aria-labelledby="danger-zone-heading"
        className="flex flex-col gap-3 rounded-xl border border-[#e7c9c9] bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
      >
        <div className="min-w-0">
          <h2
            id="danger-zone-heading"
            className="text-sm font-semibold text-[var(--danger)]"
          >
            Zona Bahaya
          </h2>
          <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
            Hapus akun dan data profil Anda secara permanen. Tindakan ini tidak
            dapat dibatalkan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--danger)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7f1d1d] active:bg-[#651616] sm:w-auto"
        >
          <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Hapus Akun</span>
        </button>
      </section>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
          onClick={handleClose}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-2xl border border-[var(--line)] bg-[var(--surface)] shadow-xl sm:rounded-xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
              <h2
                id="delete-account-modal-title"
                className="text-base font-semibold text-[var(--danger)]"
              >
                Konfirmasi Hapus Akun
              </h2>
              <button
                type="button"
                onClick={handleClose}
                disabled={isPending}
                aria-label="Tutup dialog"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form action={formAction} className="space-y-4 p-5" noValidate>
              <p className="text-sm text-[var(--ink-muted)]">
                Akun <strong className="font-semibold text-[var(--ink)]">{email}</strong>{" "}
                beserta profil terkait akan dihapus permanen dari autentikasi dan
                database.
              </p>

              <div>
                <label
                  htmlFor="delete-account-confirm"
                  className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
                >
                  Ketik <span className="font-bold text-[var(--danger)]">HAPUS</span>{" "}
                  untuk mengonfirmasi
                </label>
                <input
                  id="delete-account-confirm"
                  name="confirmText"
                  type="text"
                  autoComplete="off"
                  autoFocus
                  required
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="HAPUS"
                  className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] placeholder:text-[#6e6b63] focus:border-[var(--danger)]"
                />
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

              <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={isPending}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={!isConfirmed || isPending}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[var(--danger)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#7f1d1d] disabled:opacity-50"
                >
                  {isPending ? "Menghapus..." : "Ya, Hapus Akun Permanen"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
