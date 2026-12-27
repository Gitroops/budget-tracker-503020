import type { ExpenseBucket, TransactionType } from "@/lib/validation";

export interface TransactionRecord {
  id: string;
  title: string;
  type: TransactionType;
  sourceOrBucket: string;
  subCategory: string | null;
  amount: number;
  transactionDate: string;
  notes: string | null;
  createdAt: string;
}

export interface BudgetSettingRecord {
  id: number;
  needsPct: number;
  wantsPct: number;
  savingsPct: number;
  updatedAt: string;
}

export interface BucketSummary {
  pct: number;
  allocated: number;
  spent: number;
  remaining: number;
}

export interface BudgetSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  buckets: Record<ExpenseBucket, BucketSummary>;
}

export interface TransactionsResponse {
  transactions: TransactionRecord[];
  settings: BudgetSettingRecord;
  summary: BudgetSummary;
}

export interface TransactionFilters {
  type: "" | TransactionType;
  sourceOrBucket: string;
  month: string;
  search: string;
}

export const BUCKET_META: Record<
  ExpenseBucket,
  {
    label: string;
    englishLabel: string;
    description: string;
    barClass: string;
    textClass: string;
    bgSoftClass: string;
    borderSoftClass: string;
  }
> = {
  needs: {
    label: "Kebutuhan",
    englishLabel: "Needs",
    description: "Makan, transport, tagihan, dan kebutuhan pokok",
    barClass: "bg-[#1f4e79]",
    textClass: "text-[#1f4e79]",
    bgSoftClass: "bg-[#eef3f8]",
    borderSoftClass: "border-[#c7d7e6]",
  },
  wants: {
    label: "Keinginan",
    englishLabel: "Wants",
    description: "Hiburan, jajan, hobi, dan belanja non-pokok",
    barClass: "bg-[#9a5b13]",
    textClass: "text-[#9a5b13]",
    bgSoftClass: "bg-[#f8f1e6]",
    borderSoftClass: "border-[#e6d1b3]",
  },
  savings: {
    label: "Tabungan",
    englishLabel: "Savings",
    description: "Dana darurat, investasi, dan tujuan jangka panjang",
    barClass: "bg-[#14532d]",
    textClass: "text-[#14532d]",
    bgSoftClass: "bg-[#eaf2ed]",
    borderSoftClass: "border-[#bfd7c7]",
  },
};
