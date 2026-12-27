"use client";

import { AlertTriangle } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { BUCKET_META, type BudgetSummary } from "@/lib/types";
import { EXPENSE_BUCKETS } from "@/lib/validation";

interface BucketCardsProps {
  summary: BudgetSummary | null;
  isLoading: boolean;
  activeBucketFilter: string;
  onSelectBucket: (bucket: string) => void;
}

export function BucketCards({
  summary,
  isLoading,
  activeBucketFilter,
  onSelectBucket,
}: BucketCardsProps) {
  if (isLoading && !summary) {
    return (
      <section aria-labelledby="buckets-heading" aria-busy="true">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2
            id="buckets-heading"
            className="text-base font-semibold tracking-tight text-[var(--ink)]"
          >
            Kantong Anggaran
          </h2>
          <span className="text-xs text-[var(--ink-muted)]">
            Memuat alokasi...
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {EXPENSE_BUCKETS.map((bucket, index) => (
            <div
              key={bucket}
              className={`h-44 animate-pulse rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 ${
                index === 2 ? "sm:col-span-2 lg:col-span-1" : ""
              }`}
            >
              <div className="h-4 w-28 rounded bg-[var(--surface-muted)]" />
              <div className="mt-5 h-8 w-40 rounded bg-[var(--surface-muted)]" />
              <div className="mt-6 h-2.5 w-full rounded-full bg-[var(--surface-muted)]" />
              <div className="mt-3 h-3 w-48 rounded bg-[var(--surface-muted)]" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="buckets-heading">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="buckets-heading"
          className="text-base font-semibold tracking-tight text-[var(--ink)]"
        >
          Kantong Anggaran
        </h2>
        <p className="text-xs text-[var(--ink-muted)]">
          Pilih kartu untuk menyaring riwayat pengeluaran
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {EXPENSE_BUCKETS.map((bucket, index) => {
          const meta = BUCKET_META[bucket];
          const data = summary?.buckets[bucket] ?? {
            pct: bucket === "needs" ? 50 : bucket === "wants" ? 30 : 20,
            allocated: 0,
            spent: 0,
            remaining: 0,
          };

          const isOverBudget = data.remaining < 0;
          const remainingRatio =
            data.allocated > 0
              ? Math.max(0, Math.min(100, (data.remaining / data.allocated) * 100))
              : 0;
          const remainingPercentLabel =
            data.allocated > 0 ? Math.round((data.remaining / data.allocated) * 100) : 0;
          const isSelected = activeBucketFilter === bucket;

          return (
            <button
              key={bucket}
              type="button"
              onClick={() => onSelectBucket(isSelected ? "" : bucket)}
              aria-pressed={isSelected}
              className={`group flex min-w-0 flex-col rounded-xl border bg-[var(--surface)] p-4 text-left transition-colors sm:p-5 ${
                index === 2 ? "sm:col-span-2 lg:col-span-1" : ""
              } ${
                isSelected
                  ? "border-[var(--ink)] bg-[#fcfbf8]"
                  : "border-[var(--line)] hover:border-[#b9b5aa] active:bg-[var(--paper)]"
              }`}
            >
              <div className="flex w-full items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-sm font-semibold text-[var(--ink)]">
                    {meta.label}
                    <span className="ml-1.5 font-normal text-[var(--ink-muted)]">
                      ({meta.englishLabel})
                    </span>
                  </span>
                  <span className="mt-0.5 block text-xs text-[var(--ink-muted)]">
                    {meta.description}
                  </span>
                </div>
                <span
                  className={`shrink-0 rounded-md border px-2 py-0.5 text-xs font-semibold tabular-nums ${meta.bgSoftClass} ${meta.borderSoftClass} ${meta.textClass}`}
                >
                  {data.pct}%
                </span>
              </div>

              <div className="mt-4 w-full">
                <p className="text-xs font-medium text-[var(--ink-muted)]">
                  Sisa saldo
                </p>
                <p
                  className={`mt-0.5 text-xl font-bold tracking-tight tabular-nums sm:text-2xl ${
                    isOverBudget ? "text-[var(--danger)]" : "text-[var(--ink)]"
                  }`}
                >
                  {formatRupiah(data.remaining)}
                </p>
              </div>

              <div className="mt-4 w-full">
                <div
                  role="progressbar"
                  aria-label={`Sisa saldo ${meta.label}`}
                  aria-valuenow={Math.round(remainingRatio)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"
                >
                  <div
                    className={`h-full rounded-full transition-[width] duration-200 ${
                      isOverBudget ? "bg-[var(--danger)]" : meta.barClass
                    }`}
                    style={{
                      width: `${isOverBudget ? 100 : remainingRatio}%`,
                    }}
                  />
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
                  <span className="text-[var(--ink-muted)] tabular-nums">
                    Terpakai{" "}
                    <strong className="font-semibold text-[var(--ink)]">
                      {formatRupiah(data.spent)}
                    </strong>{" "}
                    / {formatRupiah(data.allocated)}
                  </span>

                  {isOverBudget ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--danger)]">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Melebihi alokasi
                    </span>
                  ) : data.allocated > 0 ? (
                    <span className="font-medium text-[var(--ink-muted)] tabular-nums">
                      Sisa {remainingPercentLabel}%
                    </span>
                  ) : (
                    <span className="text-[var(--ink-muted)]">
                      Belum ada pemasukan
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
