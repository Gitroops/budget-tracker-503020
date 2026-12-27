"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { TransactionFormFields } from "@/components/TransactionFormFields";
import type { TransactionRecord } from "@/lib/types";
import {
  EXPENSE_BUCKETS,
  INCOME_SOURCES,
  transactionSchema,
  type TransactionType,
} from "@/lib/validation";

interface TransactionModalProps {
  isOpen: boolean;
  editingTransaction: TransactionRecord | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

function toDateInputValue(dateString?: string): string {
  const date = dateString ? new Date(dateString) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 10);
}

export function TransactionModal({
  isOpen,
  editingTransaction,
  onClose,
  onSaved,
}: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>(
    editingTransaction?.type ?? "expense"
  );
  const [title, setTitle] = useState(editingTransaction?.title ?? "");
  const [sourceOrBucket, setSourceOrBucket] = useState<string>(
    editingTransaction?.sourceOrBucket ?? "needs"
  );
  const [amount, setAmount] = useState(
    editingTransaction ? String(editingTransaction.amount) : ""
  );
  const [subCategory, setSubCategory] = useState(
    editingTransaction?.subCategory ?? ""
  );
  const [transactionDate, setTransactionDate] = useState(() =>
    toDateInputValue(editingTransaction?.transactionDate)
  );
  const [notes, setNotes] = useState(editingTransaction?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    setSourceOrBucket(
      nextType === "income" ? INCOME_SOURCES[0] : EXPENSE_BUCKETS[0]
    );
    setFieldErrors({});
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    const payload = {
      title,
      type,
      sourceOrBucket,
      amount: amount === "" ? NaN : Number(amount),
      subCategory: subCategory.trim() || null,
      transactionDate: transactionDate
        ? new Date(`${transactionDate}T12:00:00`).toISOString()
        : undefined,
      notes: notes.trim() || null,
    };

    const validated = transactionSchema.safeParse(payload);
    if (!validated.success) {
      const nextErrors: Record<string, string[]> = {};
      for (const issue of validated.error.issues) {
        const key = String(issue.path[0] ?? "_root");
        nextErrors[key] = [...(nextErrors[key] ?? []), issue.message];
      }
      setFieldErrors(nextErrors);
      setError(
        validated.error.issues[0]?.message ?? "Periksa kembali isian formulir."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const url = editingTransaction
        ? `/api/transactions/${editingTransaction.id}`
        : "/api/transactions";
      const method = editingTransaction ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (data?.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setError(data?.error ?? "Gagal menyimpan transaksi. Coba lagi.");
        return;
      }

      onSaved(
        editingTransaction
          ? "Transaksi berhasil diperbarui."
          : "Transaksi baru berhasil ditambahkan."
      );
      onClose();
    } catch {
      setError("Koneksi bermasalah. Gagal menghubungi server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-[var(--line)] bg-[var(--surface)] shadow-xl sm:rounded-xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
          <h2
            id="tx-modal-title"
            className="text-base font-semibold text-[var(--ink)]"
          >
            {editingTransaction ? "Ubah Transaksi" : "Tambah Transaksi"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Tutup dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5" noValidate>
          <TransactionFormFields
            type={type}
            title={title}
            sourceOrBucket={sourceOrBucket}
            amount={amount}
            subCategory={subCategory}
            transactionDate={transactionDate}
            notes={notes}
            fieldErrors={fieldErrors}
            onTypeSwitch={handleTypeSwitch}
            onTitleChange={setTitle}
            onSourceOrBucketChange={setSourceOrBucket}
            onAmountChange={setAmount}
            onSubCategoryChange={setSubCategory}
            onDateChange={setTransactionDate}
            onNotesChange={setNotes}
          />

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-[#e7c9c9] bg-[var(--danger-bg)] px-3 py-2.5 text-xs font-medium text-[var(--danger)]"
            >
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {isSubmitting
                ? "Menyimpan..."
                : editingTransaction
                  ? "Simpan Perubahan"
                  : "Simpan Transaksi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
