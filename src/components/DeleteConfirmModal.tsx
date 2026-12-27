"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { TransactionRecord } from "@/lib/types";

interface DeleteConfirmModalProps {
  transaction: TransactionRecord | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  transaction,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  useEffect(() => {
    if (!transaction) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [transaction, isDeleting, onCancel]);

  if (!transaction) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      onClick={() => {
        if (!isDeleting) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-t-2xl border border-[var(--line)] bg-[var(--surface)] shadow-xl sm:rounded-xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
          <h2
            id="delete-modal-title"
            className="text-base font-semibold text-[var(--ink)]"
          >
            Hapus Transaksi
          </h2>
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Tutup dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <p className="text-sm text-[var(--ink-muted)]">
            Transaksi berikut akan dihapus permanen dan saldo kantong dihitung ulang:
          </p>
          <div className="rounded-lg bg-[var(--paper)] px-3.5 py-3">
            <p className="text-sm font-semibold text-[var(--ink)]">
              {transaction.title}
            </p>
            <p className="mt-0.5 text-sm font-medium text-[var(--ink-muted)] tabular-nums">
              {transaction.type === "income" ? "+" : "-"}
              {formatRupiah(transaction.amount)}
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={isDeleting}
              autoFocus
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isDeleting}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[var(--danger)] px-4 text-sm font-semibold text-white hover:bg-[#7f1d1d] disabled:opacity-60"
            >
              {isDeleting ? "Menghapus..." : "Ya, Hapus"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
