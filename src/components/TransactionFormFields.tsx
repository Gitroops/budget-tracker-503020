"use client";

import { formatRupiah } from "@/lib/format";
import { BUCKET_META } from "@/lib/types";
import {
  EXPENSE_BUCKETS,
  INCOME_SOURCES,
  type TransactionType,
} from "@/lib/validation";

interface TransactionFormFieldsProps {
  type: TransactionType;
  title: string;
  sourceOrBucket: string;
  amount: string;
  subCategory: string;
  transactionDate: string;
  notes: string;
  fieldErrors: Record<string, string[]>;
  onTypeSwitch: (nextType: TransactionType) => void;
  onTitleChange: (value: string) => void;
  onSourceOrBucketChange: (value: string) => void;
  onAmountChange: (value: string) => void;
  onSubCategoryChange: (value: string) => void;
  onDateChange: (value: string) => void;
  onNotesChange: (value: string) => void;
}

export function TransactionFormFields({
  type,
  title,
  sourceOrBucket,
  amount,
  subCategory,
  transactionDate,
  notes,
  fieldErrors,
  onTypeSwitch,
  onTitleChange,
  onSourceOrBucketChange,
  onAmountChange,
  onSubCategoryChange,
  onDateChange,
  onNotesChange,
}: TransactionFormFieldsProps) {
  const parsedAmountPreview = Number(amount);
  const showPreview =
    Number.isFinite(parsedAmountPreview) && parsedAmountPreview > 0;

  return (
    <>
      <fieldset>
        <legend className="mb-1.5 text-xs font-semibold text-[var(--ink-muted)]">
          Jenis Transaksi
        </legend>
        <div className="grid grid-cols-2 gap-2 rounded-lg bg-[var(--surface-muted)] p-1">
          <button
            type="button"
            onClick={() => onTypeSwitch("expense")}
            aria-pressed={type === "expense"}
            className={`min-h-[40px] rounded-md text-sm font-medium transition-colors ${
              type === "expense"
                ? "bg-[var(--surface)] text-[var(--ink)] shadow-sm"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => onTypeSwitch("income")}
            aria-pressed={type === "income"}
            className={`min-h-[40px] rounded-md text-sm font-medium transition-colors ${
              type === "income"
                ? "bg-[var(--surface)] text-[var(--accent)] shadow-sm"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            Pemasukan
          </button>
        </div>
      </fieldset>

      <div>
        <label
          htmlFor="tx-title"
          className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
        >
          Judul Transaksi
        </label>
        <input
          id="tx-title"
          type="text"
          required
          autoFocus
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder={
            type === "income"
              ? "Contoh: Gaji bulan ini"
              : "Contoh: Belanja kebutuhan mingguan"
          }
          className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] placeholder:text-[#6e6b63] focus:border-[var(--accent)]"
        />
        {fieldErrors.title && (
          <p className="mt-1 text-xs text-[var(--danger)]">{fieldErrors.title[0]}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="tx-source"
            className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
          >
            {type === "income" ? "Sumber Pemasukan" : "Kantong Anggaran"}
          </label>
          <select
            id="tx-source"
            value={sourceOrBucket}
            onChange={(e) => onSourceOrBucketChange(e.target.value)}
            className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)]"
          >
            {type === "income"
              ? INCOME_SOURCES.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))
              : EXPENSE_BUCKETS.map((bucket) => (
                  <option key={bucket} value={bucket}>
                    {BUCKET_META[bucket].label} ({BUCKET_META[bucket].englishLabel})
                  </option>
                ))}
          </select>
          {fieldErrors.sourceOrBucket && (
            <p className="mt-1 text-xs text-[var(--danger)]">
              {fieldErrors.sourceOrBucket[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="tx-amount"
            className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
          >
            Nominal (Rupiah)
          </label>
          <input
            id="tx-amount"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            required
            value={amount}
            onChange={(e) => onAmountChange(e.target.value)}
            placeholder="Contoh: 150000"
            className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] tabular-nums placeholder:text-[#6e6b63] focus:border-[var(--accent)]"
          />
          {showPreview && !fieldErrors.amount && (
            <p className="mt-1 text-xs text-[var(--ink-muted)] tabular-nums">
              {formatRupiah(parsedAmountPreview)}
            </p>
          )}
          {fieldErrors.amount && (
            <p className="mt-1 text-xs text-[var(--danger)]">
              {fieldErrors.amount[0]}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="tx-date"
            className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
          >
            Tanggal
          </label>
          <input
            id="tx-date"
            type="date"
            value={transactionDate}
            onChange={(e) => onDateChange(e.target.value)}
            className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] tabular-nums focus:border-[var(--accent)]"
          />
        </div>

        <div>
          <label
            htmlFor="tx-subcategory"
            className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
          >
            Sub-kategori (Opsional)
          </label>
          <input
            id="tx-subcategory"
            type="text"
            value={subCategory}
            onChange={(e) => onSubCategoryChange(e.target.value)}
            placeholder="Contoh: Transport, Makan"
            className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] placeholder:text-[#6e6b63] focus:border-[var(--accent)]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="tx-notes"
          className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
        >
          Catatan (Opsional)
        </label>
        <textarea
          id="tx-notes"
          rows={2}
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Tambahkan keterangan jika diperlukan"
          className="w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--ink)] placeholder:text-[#6e6b63] focus:border-[var(--accent)]"
        />
      </div>
    </>
  );
}
