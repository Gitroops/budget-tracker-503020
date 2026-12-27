import { z } from "zod";

export const TRANSACTION_TYPES = ["income", "expense"] as const;
export const INCOME_SOURCES = [
  "Gaji",
  "Uang Bulanan",
  "THR",
  "Freelance",
  "Lainnya",
] as const;
export const EXPENSE_BUCKETS = ["needs", "wants", "savings"] as const;

export type TransactionType = (typeof TRANSACTION_TYPES)[number];
export type IncomeSource = (typeof INCOME_SOURCES)[number];
export type ExpenseBucket = (typeof EXPENSE_BUCKETS)[number];

const optionalTextSchema = (maxLength: number, label: string) =>
  z
    .string()
    .trim()
    .max(maxLength, `${label} maksimal ${maxLength} karakter`)
    .optional()
    .nullable()
    .transform((val) => {
      if (val === undefined || val === null || val === "") {
        return null;
      }
      return val;
    });

const optionalDateSchema = z
  .union([z.date(), z.string(), z.number()])
  .optional()
  .nullable()
  .transform((val, ctx) => {
    if (val === undefined || val === null || val === "") {
      return undefined;
    }
    const parsed = val instanceof Date ? val : new Date(val);
    if (Number.isNaN(parsed.getTime())) {
      ctx.addIssue({
        code: "custom",
        message: "Format tanggal tidak valid",
      });
      return z.NEVER;
    }
    return parsed;
  });

export const transactionBaseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Judul transaksi wajib diisi")
    .max(120, "Judul maksimal 120 karakter"),
  type: z.enum(TRANSACTION_TYPES, "Tipe transaksi harus income atau expense"),
  sourceOrBucket: z
    .string()
    .trim()
    .min(1, "Sumber pemasukan atau kantong wajib dipilih"),
  subCategory: optionalTextSchema(80, "Sub-kategori"),
  amount: z.coerce
    .number("Nominal harus berupa angka")
    .int("Nominal harus bilangan bulat")
    .positive("Nominal harus lebih dari 0")
    .max(2_147_483_647, "Nominal melebihi batas maksimum"),
  transactionDate: optionalDateSchema,
  notes: optionalTextSchema(500, "Catatan"),
});

export const transactionSchema = transactionBaseSchema.superRefine(
  (data, ctx) => {
    if (
      data.type === "income" &&
      !INCOME_SOURCES.includes(data.sourceOrBucket as IncomeSource)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["sourceOrBucket"],
        message: `Sumber pemasukan harus salah satu dari: ${INCOME_SOURCES.join(", ")}`,
      });
    }

    if (
      data.type === "expense" &&
      !EXPENSE_BUCKETS.includes(data.sourceOrBucket as ExpenseBucket)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["sourceOrBucket"],
        message: `Kantong pengeluaran harus salah satu dari: ${EXPENSE_BUCKETS.join(", ")}`,
      });
    }
  }
);

export const transactionPartialSchema = transactionBaseSchema.partial();

export const budgetSettingSchema = z
  .object({
    needsPct: z.coerce
      .number("Persentase kebutuhan harus berupa angka")
      .int("Persentase kebutuhan harus bilangan bulat")
      .min(0, "Persentase kebutuhan minimal 0%")
      .max(100, "Persentase kebutuhan maksimal 100%"),
    wantsPct: z.coerce
      .number("Persentase keinginan harus berupa angka")
      .int("Persentase keinginan harus bilangan bulat")
      .min(0, "Persentase keinginan minimal 0%")
      .max(100, "Persentase keinginan maksimal 100%"),
    savingsPct: z.coerce
      .number("Persentase tabungan harus berupa angka")
      .int("Persentase tabungan harus bilangan bulat")
      .min(0, "Persentase tabungan minimal 0%")
      .max(100, "Persentase tabungan maksimal 100%"),
  })
  .refine((data) => data.needsPct + data.wantsPct + data.savingsPct === 100, {
    message: "Total rasio kebutuhan, keinginan, dan tabungan harus sama dengan 100%",
    path: ["total"],
  });

export type TransactionInput = z.infer<typeof transactionSchema>;
export type TransactionPartialInput = z.infer<typeof transactionPartialSchema>;
export type BudgetSettingInput = z.infer<typeof budgetSettingSchema>;

export function formatZodErrors(error: z.ZodError): {
  message: string;
  fieldErrors: Record<string, string[]>;
} {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_root";
    if (!fieldErrors[key]) {
      fieldErrors[key] = [];
    }
    fieldErrors[key].push(issue.message);
  }

  return {
    message: error.issues[0]?.message ?? "Data tidak valid",
    fieldErrors,
  };
}
