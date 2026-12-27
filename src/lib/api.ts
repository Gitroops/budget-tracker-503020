import type { TransactionsResponse } from "@/lib/types";

export type RequestTransactionsResult =
  | { ok: true; data: TransactionsResponse }
  | { ok: false; aborted: boolean; error: string };

export async function requestTransactions(
  url: string,
  signal?: AbortSignal
): Promise<RequestTransactionsResult> {
  try {
    const response = await fetch(url, { cache: "no-store", signal });
    const data = (await response.json().catch(() => null)) as
      | TransactionsResponse
      | { error?: string }
      | null;

    if (!response.ok || !data || !("transactions" in data)) {
      return {
        ok: false,
        aborted: false,
        error:
          (data && "error" in data && data.error) ||
          "Gagal memuat data dari server. Pastikan database sudah terhubung.",
      };
    }

    return { ok: true, data };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return { ok: false, aborted: true, error: "" };
    }
    return {
      ok: false,
      aborted: false,
      error: "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.",
    };
  }
}

export function formatMonthLabel(month: string): string {
  if (!month) return "Semua periode";
  const [year, m] = month.split("-").map(Number);
  if (!year || !m) return "Semua periode";
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, m - 1, 1));
}
