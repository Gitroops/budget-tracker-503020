"use client";

import { Pencil, Trash2 } from "lucide-react";
import { TransactionFiltersBar } from "@/components/TransactionFiltersBar";
import { formatDateID, formatRupiah } from "@/lib/format";
import {
  BUCKET_META,
  type TransactionFilters,
  type TransactionRecord,
} from "@/lib/types";
import type { ExpenseBucket } from "@/lib/validation";

interface TransactionHistoryProps {
  transactions: TransactionRecord[];
  filters: TransactionFilters;
  isLoading: boolean;
  onFilterChange: (patch: Partial<TransactionFilters>) => void;
  onResetFilters: () => void;
  onEdit: (transaction: TransactionRecord) => void;
  onDelete: (transaction: TransactionRecord) => void;
  onOpenCreateModal: () => void;
}

function getSourceOrBucketLabel(tx: TransactionRecord): {
  label: string;
  className: string;
} {
  if (tx.type === "income") {
    return {
      label: tx.sourceOrBucket,
      className: "border border-[#bfd7c7] bg-[#eaf2ed] text-[#14532d]",
    };
  }
  const bucket = tx.sourceOrBucket as ExpenseBucket;
  const meta = BUCKET_META[bucket];
  if (!meta) {
    return {
      label: tx.sourceOrBucket,
      className:
        "border border-[var(--line)] bg-[var(--surface-muted)] text-[var(--ink)]",
    };
  }
  return {
    label: meta.label,
    className: `border ${meta.borderSoftClass} ${meta.bgSoftClass} ${meta.textClass}`,
  };
}

export function TransactionHistory({
  transactions,
  filters,
  isLoading,
  onFilterChange,
  onResetFilters,
  onEdit,
  onDelete,
  onOpenCreateModal,
}: TransactionHistoryProps) {
  const hasActiveFilter = Boolean(
    filters.type ||
      filters.sourceOrBucket ||
      filters.month ||
      filters.search.trim()
  );

  return (
    <section
      aria-labelledby="history-heading"
      className="rounded-xl border border-[var(--line)] bg-[var(--surface)]"
    >
      <TransactionFiltersBar
        filters={filters}
        resultCount={transactions.length}
        isLoading={isLoading}
        onFilterChange={onFilterChange}
        onResetFilters={onResetFilters}
      />

      {isLoading ? (
        <div className="divide-y divide-[var(--line)] p-4 sm:p-5" aria-busy="true">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="flex animate-pulse items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
            >
              <div className="space-y-2">
                <div className="h-4 w-40 rounded bg-[var(--surface-muted)] sm:w-56" />
                <div className="h-3 w-24 rounded bg-[var(--surface-muted)]" />
              </div>
              <div className="h-4 w-24 rounded bg-[var(--surface-muted)]" />
            </div>
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <div className="px-4 py-12 text-center sm:px-6">
          <p className="text-sm font-semibold text-[var(--ink)]">
            {hasActiveFilter
              ? "Tidak ada transaksi yang cocok dengan filter"
              : "Belum ada transaksi tercatat"}
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-[var(--ink-muted)]">
            {hasActiveFilter
              ? "Ubah kata kunci pencarian, pilihan kantong, atau periode bulan untuk melihat catatan lainnya."
              : "Mulai dengan mencatat pemasukan pertama agar alokasi Kebutuhan, Keinginan, dan Tabungan terhitung otomatis."}
          </p>
          <div className="mt-5 flex justify-center">
            {hasActiveFilter ? (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)]"
              >
                Reset Filter
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenCreateModal}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                Catat Transaksi Pertama
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--line)] bg-[var(--paper)] text-xs font-semibold text-[var(--ink-muted)]">
                  <th scope="col" className="px-5 py-3">
                    Tanggal
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Transaksi
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Sumber / Kantong
                  </th>
                  <th scope="col" className="px-5 py-3 text-right">
                    Nominal
                  </th>
                  <th scope="col" className="px-5 py-3 text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {transactions.map((tx) => {
                  const badge = getSourceOrBucketLabel(tx);
                  const isIncome = tx.type === "income";
                  return (
                    <tr
                      key={tx.id}
                      className="transition-colors hover:bg-[#faf9f5]"
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 text-[var(--ink-muted)] tabular-nums">
                        {formatDateID(tx.transactionDate)}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-[var(--ink)]">{tx.title}</p>
                        {(tx.subCategory || tx.notes) && (
                          <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                            {[tx.subCategory, tx.notes].filter(Boolean).join(" • ")}
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <span
                          className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td
                        className={`whitespace-nowrap px-5 py-3.5 text-right font-semibold tabular-nums ${
                          isIncome ? "text-[var(--accent)]" : "text-[var(--ink)]"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatRupiah(tx.amount)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEdit(tx)}
                            aria-label={`Ubah transaksi ${tx.title}`}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(tx)}
                            aria-label={`Hapus transaksi ${tx.title}`}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:bg-[var(--danger-bg)] hover:text-[var(--danger)]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <ul className="divide-y divide-[var(--line)] md:hidden">
            {transactions.map((tx) => {
              const badge = getSourceOrBucketLabel(tx);
              const isIncome = tx.type === "income";
              return (
                <li key={tx.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[var(--ink)]">
                        {tx.title}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                        <span
                          className={`inline-block rounded-md px-2 py-0.5 font-medium ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        <span className="tabular-nums">
                          {formatDateID(tx.transactionDate)}
                        </span>
                      </div>
                      {(tx.subCategory || tx.notes) && (
                        <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
                          {[tx.subCategory, tx.notes].filter(Boolean).join(" • ")}
                        </p>
                      )}
                    </div>
                    <p
                      className={`shrink-0 text-sm font-bold tabular-nums ${
                        isIncome ? "text-[var(--accent)]" : "text-[var(--ink)]"
                      }`}
                    >
                      {isIncome ? "+" : "-"}
                      {formatRupiah(tx.amount)}
                    </p>
                  </div>

                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(tx)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--ink)] active:bg-[var(--surface-muted)]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(tx)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#e7c9c9] bg-[var(--danger-bg)] px-3 text-xs font-medium text-[var(--danger)] active:bg-[#fad8d8]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Hapus
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
