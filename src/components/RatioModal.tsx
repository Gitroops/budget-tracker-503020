"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { BudgetSettingRecord } from "@/lib/types";
import { budgetSettingSchema } from "@/lib/validation";

interface RatioModalProps {
  isOpen: boolean;
  settings: BudgetSettingRecord | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const PRESETS = [
  { label: "50 / 30 / 20", needsPct: 50, wantsPct: 30, savingsPct: 20 },
  { label: "60 / 20 / 20", needsPct: 60, wantsPct: 20, savingsPct: 20 },
  { label: "40 / 30 / 30", needsPct: 40, wantsPct: 30, savingsPct: 30 },
] as const;

export function RatioModal({
  isOpen,
  settings,
  onClose,
  onSaved,
}: RatioModalProps) {
  const [needsPct, setNeedsPct] = useState(String(settings?.needsPct ?? 50));
  const [wantsPct, setWantsPct] = useState(String(settings?.wantsPct ?? 30));
  const [savingsPct, setSavingsPct] = useState(
    String(settings?.savingsPct ?? 20)
  );
  const [error, setError] = useState<string | null>(null);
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

  const needsVal = Number(needsPct) || 0;
  const wantsVal = Number(wantsPct) || 0;
  const savingsVal = Number(savingsPct) || 0;
  const total = needsVal + wantsVal + savingsVal;
  const isBalanced = total === 100;

  const barTotal = total > 0 ? total : 100;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const parsed = budgetSettingSchema.safeParse({
      needsPct: Number(needsPct),
      wantsPct: Number(wantsPct),
      savingsPct: Number(savingsPct),
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Total rasio harus 100%.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error ?? "Gagal menyimpan pengaturan rasio.");
        return;
      }

      onSaved(
        `Rasio diperbarui ke ${parsed.data.needsPct}/${parsed.data.wantsPct}/${parsed.data.savingsPct}.`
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
        aria-labelledby="ratio-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-2xl border border-[var(--line)] bg-[var(--surface)] shadow-xl sm:rounded-xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
          <h2
            id="ratio-modal-title"
            className="text-base font-semibold text-[var(--ink)]"
          >
            Atur Rasio Anggaran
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

        <form onSubmit={handleSubmit} className="space-y-5 p-5" noValidate>
          <p className="text-sm text-[var(--ink-muted)]">
            Setiap pemasukan otomatis dibagi mengikuti persentase di bawah ini.
            Total ketiga kantong wajib tepat 100%.
          </p>

          <div>
            <p className="mb-2 text-xs font-semibold text-[var(--ink-muted)]">
              Pilihan cepat
            </p>
            <div className="grid grid-cols-3 gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setNeedsPct(String(preset.needsPct));
                    setWantsPct(String(preset.wantsPct));
                    setSavingsPct(String(preset.savingsPct));
                    setError(null);
                  }}
                  className="min-h-[40px] rounded-lg border border-[var(--line)] bg-[var(--paper)] px-2 text-xs font-semibold text-[var(--ink)] tabular-nums hover:bg-[var(--surface-muted)]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="ratio-needs"
                className="mb-1 flex items-center justify-between text-xs font-semibold text-[var(--ink)]"
              >
                <span>Kebutuhan (Needs)</span>
                <span className="text-[#1f4e79] tabular-nums">{needsVal}%</span>
              </label>
              <input
                id="ratio-needs"
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                step={1}
                autoFocus
                value={needsPct}
                onChange={(e) => {
                  setNeedsPct(e.target.value);
                  setError(null);
                }}
                className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] tabular-nums focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label
                htmlFor="ratio-wants"
                className="mb-1 flex items-center justify-between text-xs font-semibold text-[var(--ink)]"
              >
                <span>Keinginan (Wants)</span>
                <span className="text-[#9a5b13] tabular-nums">{wantsVal}%</span>
              </label>
              <input
                id="ratio-wants"
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                step={1}
                value={wantsPct}
                onChange={(e) => {
                  setWantsPct(e.target.value);
                  setError(null);
                }}
                className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] tabular-nums focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label
                htmlFor="ratio-savings"
                className="mb-1 flex items-center justify-between text-xs font-semibold text-[var(--ink)]"
              >
                <span>Tabungan (Savings)</span>
                <span className="text-[#14532d] tabular-nums">{savingsVal}%</span>
              </label>
              <input
                id="ratio-savings"
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                step={1}
                value={savingsPct}
                onChange={(e) => {
                  setSavingsPct(e.target.value);
                  setError(null);
                }}
                className="min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] tabular-nums focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
              <div
                className="h-full bg-[#1f4e79] transition-[width] duration-150"
                style={{ width: `${Math.max(0, (needsVal / barTotal) * 100)}%` }}
              />
              <div
                className="h-full bg-[#9a5b13] transition-[width] duration-150"
                style={{ width: `${Math.max(0, (wantsVal / barTotal) * 100)}%` }}
              />
              <div
                className="h-full bg-[#14532d] transition-[width] duration-150"
                style={{ width: `${Math.max(0, (savingsVal / barTotal) * 100)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--ink-muted)]">Total pembagian</span>
              <span
                className={`font-semibold tabular-nums ${
                  isBalanced ? "text-[var(--accent)]" : "text-[var(--danger)]"
                }`}
              >
                {total}% {isBalanced ? "(Pas)" : `(${total > 100 ? "+" : ""}${total - 100}%)`}
              </span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-[#e7c9c9] bg-[var(--danger-bg)] px-3 py-2.5 text-xs font-medium text-[var(--danger)]"
            >
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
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
              disabled={isSubmitting || !isBalanced}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan Rasio"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
