"use client";

import Link from "next/link";
import {
  Plus,
  SlidersHorizontal,
  ArrowDownLeft,
  ArrowUpRight,
  UserRound,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { BudgetSettingRecord, BudgetSummary } from "@/lib/types";

interface BudgetHeaderProps {
  summary: BudgetSummary | null;
  settings: BudgetSettingRecord | null;
  activeMonthLabel: string;
  isLoading: boolean;
  onOpenRatioModal: () => void;
  onOpenCreateModal: () => void;
}

export function BudgetHeader({
  summary,
  settings,
  activeMonthLabel,
  isLoading,
  onOpenRatioModal,
  onOpenCreateModal,
}: BudgetHeaderProps) {
  const ratioLabel = settings
    ? `${settings.needsPct}/${settings.wantsPct}/${settings.savingsPct}`
    : "50/30/20";

  const isNegativeBalance = summary ? summary.balance < 0 : false;

  return (
    <header className="border-b border-[var(--line)] bg-[var(--surface)]">
      <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="text-sm font-semibold tracking-tight text-[var(--ink)]">
                Kas {ratioLabel}
              </p>
              <span className="text-sm text-[var(--ink-muted)]">
                {activeMonthLabel}
              </span>
              <Link
                href="/account"
                className="ml-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--paper)] px-2.5 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)] sm:ml-2"
              >
                <UserRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Akun</span>
              </Link>
            </div>

            <div>
              <h1 className="text-sm font-medium text-[var(--ink-muted)]">
                Total Saldo
              </h1>
              {isLoading && !summary ? (
                <div
                  className="mt-2 h-10 w-56 animate-pulse rounded-md bg-[var(--surface-muted)] sm:h-12 sm:w-72"
                  aria-label="Memuat total saldo"
                />
              ) : (
                <p
                  className={`mt-1 text-[clamp(1.85rem,4.5vw,2.75rem)] font-bold leading-none tracking-tight tabular-nums ${
                    isNegativeBalance ? "text-[var(--danger)]" : "text-[var(--ink)]"
                  }`}
                >
                  {formatRupiah(summary?.balance ?? 0)}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm">
              <div className="flex items-center gap-1.5 text-[var(--ink-muted)]">
                <ArrowDownLeft
                  className="h-4 w-4 shrink-0 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span>Pemasukan:</span>
                <span className="font-semibold text-[var(--ink)] tabular-nums">
                  {isLoading && !summary
                    ? "..."
                    : formatRupiah(summary?.totalIncome ?? 0)}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[var(--ink-muted)]">
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[var(--danger)]"
                  aria-hidden="true"
                />
                <span>Pengeluaran:</span>
                <span className="font-semibold text-[var(--ink)] tabular-nums">
                  {isLoading && !summary
                    ? "..."
                    : formatRupiah(summary?.totalExpense ?? 0)}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:shrink-0 sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={onOpenRatioModal}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)] active:bg-[#e2dfd6] sm:px-4"
            >
              <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Atur Rasio</span>
            </button>
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] active:bg-[#0c311a] sm:px-5"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Tambah Transaksi</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
