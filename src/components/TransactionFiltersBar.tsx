"use client";

import { RotateCcw, Search, X } from "lucide-react";
import { BUCKET_META, type TransactionFilters } from "@/lib/types";
import { EXPENSE_BUCKETS, INCOME_SOURCES } from "@/lib/validation";

interface TransactionFiltersBarProps {
  filters: TransactionFilters;
  resultCount: number;
  isLoading: boolean;
  onFilterChange: (patch: Partial<TransactionFilters>) => void;
  onResetFilters: () => void;
}

export function TransactionFiltersBar({
  filters,
  resultCount,
  isLoading,
  onFilterChange,
  onResetFilters,
}: TransactionFiltersBarProps) {
  const hasActiveFilter = Boolean(
    filters.type ||
      filters.sourceOrBucket ||
      filters.month ||
      filters.search.trim()
  );

  const sourceOrBucketOptions =
    filters.type === "income"
      ? INCOME_SOURCES.map((src) => ({ value: src, label: src }))
      : filters.type === "expense"
        ? EXPENSE_BUCKETS.map((b) => ({ value: b, label: BUCKET_META[b].label }))
        : [
            ...EXPENSE_BUCKETS.map((b) => ({
              value: b,
              label: `Pengeluaran: ${BUCKET_META[b].label}`,
            })),
            ...INCOME_SOURCES.map((src) => ({
              value: src,
              label: `Pemasukan: ${src}`,
            })),
          ];

  return (
    <div className="border-b border-[var(--line)] p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="history-heading"
          className="text-base font-semibold tracking-tight text-[var(--ink)]"
        >
          Riwayat Transaksi
        </h2>
        <p className="text-xs text-[var(--ink-muted)] tabular-nums">
          {isLoading ? "Memuat..." : `${resultCount} transaksi`}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative min-w-0 sm:col-span-2 lg:col-span-4">
          <label htmlFor="tx-search" className="sr-only">
            Cari transaksi
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <input
            id="tx-search"
            type="search"
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            placeholder="Cari judul, sub-kategori, atau catatan..."
            className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--paper)] pl-9 pr-9 text-sm text-[var(--ink)] placeholder:text-[#6e6b63] focus:border-[var(--accent)] focus:bg-[var(--surface)]"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onFilterChange({ search: "" })}
              aria-label="Hapus kata kunci pencarian"
              className="absolute right-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="min-w-0 lg:col-span-2">
          <label htmlFor="tx-filter-type" className="sr-only">
            Filter tipe transaksi
          </label>
          <select
            id="tx-filter-type"
            value={filters.type}
            onChange={(e) =>
              onFilterChange({
                type: e.target.value as TransactionFilters["type"],
                sourceOrBucket: "",
              })
            }
            className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)]"
          >
            <option value="">Semua tipe</option>
            <option value="income">Pemasukan</option>
            <option value="expense">Pengeluaran</option>
          </select>
        </div>

        <div className="min-w-0 lg:col-span-3">
          <label htmlFor="tx-filter-source" className="sr-only">
            Filter sumber atau kantong
          </label>
          <select
            id="tx-filter-source"
            value={filters.sourceOrBucket}
            onChange={(e) => onFilterChange({ sourceOrBucket: e.target.value })}
            className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)]"
          >
            <option value="">Semua sumber / kantong</option>
            {sourceOrBucketOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex min-w-0 gap-2 sm:col-span-2 lg:col-span-3">
          <label htmlFor="tx-filter-month" className="sr-only">
            Filter bulan
          </label>
          <input
            id="tx-filter-month"
            type="month"
            value={filters.month}
            onChange={(e) => onFilterChange({ month: e.target.value })}
            className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] tabular-nums focus:border-[var(--accent)]"
          />
          {hasActiveFilter && (
            <button
              type="button"
              onClick={onResetFilters}
              aria-label="Reset semua filter"
              title="Reset filter"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 text-sm font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
