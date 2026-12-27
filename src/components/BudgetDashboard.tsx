"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { BudgetHeader } from "@/components/BudgetHeader";
import { BucketCards } from "@/components/BucketCards";
import { TransactionHistory } from "@/components/TransactionHistory";
import { TransactionModal } from "@/components/TransactionModal";
import { RatioModal } from "@/components/RatioModal";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { formatMonthLabel, requestTransactions } from "@/lib/api";
import type {
  BudgetSettingRecord,
  BudgetSummary,
  TransactionFilters,
  TransactionRecord,
} from "@/lib/types";

const INITIAL_FILTERS: TransactionFilters = {
  type: "",
  sourceOrBucket: "",
  month: "",
  search: "",
};

export function BudgetDashboard() {
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [settings, setSettings] = useState<BudgetSettingRecord | null>(null);
  const [summary, setSummary] = useState<BudgetSummary | null>(null);
  const [filters, setFilters] = useState<TransactionFilters>(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<TransactionRecord | null>(null);
  const [isRatioModalOpen, setIsRatioModalOpen] = useState(false);
  const [deletingTx, setDeletingTx] = useState<TransactionRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const requestIdRef = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const queryUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.type) params.set("type", filters.type);
    if (filters.sourceOrBucket) {
      params.set("sourceOrBucket", filters.sourceOrBucket);
    }
    if (filters.month) params.set("month", filters.month);
    if (debouncedSearch) params.set("search", debouncedSearch);
    const qs = params.toString();
    return qs ? `/api/transactions?${qs}` : "/api/transactions";
  }, [filters.type, filters.sourceOrBucket, filters.month, debouncedSearch]);

  const fetchDashboard = useCallback(async (showSpinner = true) => {
    const currentRequestId = ++requestIdRef.current;
    if (showSpinner) setIsLoading(true);
    setErrorMessage(null);

    const result = await requestTransactions(queryUrl);
    if (currentRequestId !== requestIdRef.current || (!result.ok && result.aborted)) {
      return;
    }

    if (result.ok) {
      setTransactions(result.data.transactions);
      setSettings(result.data.settings);
      setSummary(result.data.summary);
    } else {
      setErrorMessage(result.error);
    }
    setIsLoading(false);
  }, [queryUrl]);

  useEffect(() => {
    const controller = new AbortController();
    const currentRequestId = ++requestIdRef.current;

    void requestTransactions(queryUrl, controller.signal).then((result) => {
      if (currentRequestId !== requestIdRef.current || (!result.ok && result.aborted)) {
        return;
      }

      if (result.ok) {
        setErrorMessage(null);
        setTransactions(result.data.transactions);
        setSettings(result.data.settings);
        setSummary(result.data.summary);
      } else {
        setErrorMessage(result.error);
      }
      setIsLoading(false);
    });

    return () => controller.abort();
  }, [queryUrl]);

  const activeMonthLabel = useMemo(
    () => formatMonthLabel(filters.month),
    [filters.month]
  );

  const handleFilterChange = (patch: Partial<TransactionFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setDebouncedSearch("");
  };

  const handleSelectBucket = (bucket: string) => {
    if (!bucket) {
      setFilters((prev) => ({ ...prev, type: "", sourceOrBucket: "" }));
      return;
    }
    setFilters((prev) => ({ ...prev, type: "expense", sourceOrBucket: bucket }));
  };

  const handleOpenCreateModal = () => {
    setEditingTx(null);
    setIsTxModalOpen(true);
  };

  const handleEdit = (tx: TransactionRecord) => {
    setEditingTx(tx);
    setIsTxModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingTx) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/transactions/${deletingTx.id}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setErrorMessage(data?.error ?? "Gagal menghapus transaksi.");
        return;
      }
      setDeletingTx(null);
      setNotice("Transaksi berhasil dihapus.");
      await fetchDashboard();
    } catch {
      setErrorMessage("Koneksi bermasalah saat menghapus transaksi.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <BudgetHeader
        summary={summary}
        settings={settings}
        activeMonthLabel={activeMonthLabel}
        isLoading={isLoading}
        onOpenRatioModal={() => setIsRatioModalOpen(true)}
        onOpenCreateModal={handleOpenCreateModal}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-8 lg:px-8">
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-3 rounded-lg border border-[#bfd7c7] bg-[#eaf2ed] px-4 py-3 text-sm text-[#14532d]"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="font-medium">{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Tutup pemberitahuan"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md hover:bg-[#d7e8dc]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-lg border border-[#e7c9c9] bg-[var(--danger-bg)] px-4 py-3.5 text-sm text-[var(--danger)] sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => void fetchDashboard()}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-lg border border-[#d8a9a9] bg-white px-3.5 text-xs font-semibold text-[var(--danger)] hover:bg-[#fceaea]"
            >
              Coba Lagi
            </button>
          </div>
        )}

        <BucketCards
          summary={summary}
          isLoading={isLoading}
          activeBucketFilter={
            filters.type === "expense" ? filters.sourceOrBucket : ""
          }
          onSelectBucket={handleSelectBucket}
        />

        <TransactionHistory
          transactions={transactions}
          filters={filters}
          isLoading={isLoading}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
          onEdit={handleEdit}
          onDelete={(tx) => setDeletingTx(tx)}
          onOpenCreateModal={handleOpenCreateModal}
        />
      </main>

      <footer className="border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto w-full max-w-6xl px-4 py-4 text-xs text-[var(--ink-muted)] sm:px-6 lg:px-8">
          Sisa tiap kantong dihitung dari (Total Pemasukan x Persentase / 100) dikurangi Total Pengeluaran kantong tersebut.
        </div>
      </footer>

      {isTxModalOpen && (
        <TransactionModal
          key={editingTx?.id ?? "new"}
          isOpen
          editingTransaction={editingTx}
          onClose={() => setIsTxModalOpen(false)}
          onSaved={(msg) => {
            setNotice(msg);
            void fetchDashboard(false);
          }}
        />
      )}

      {isRatioModalOpen && (
        <RatioModal
          key={settings?.updatedAt ?? "default"}
          isOpen
          settings={settings}
          onClose={() => setIsRatioModalOpen(false)}
          onSaved={(msg) => {
            setNotice(msg);
            void fetchDashboard(false);
          }}
        />
      )}

      <DeleteConfirmModal
        transaction={deletingTx}
        isDeleting={isDeleting}
        onCancel={() => setDeletingTx(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
