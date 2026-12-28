import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  formatZodErrors,
  transactionSchema,
  type ExpenseBucket,
} from "@/lib/validation";

const MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

function buildMonthRange(month: string): { gte: Date; lt: Date } | null {
  const match = MONTH_PATTERN.exec(month);
  if (!match) return null;

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  return {
    gte: new Date(Date.UTC(year, monthIndex, 1)),
    lt: new Date(Date.UTC(year, monthIndex + 1, 1)),
  };
}

function buildBucketSummary(
  totalIncome: number,
  pct: number,
  spent: number
) {
  const allocated = (totalIncome * pct) / 100;
  return {
    pct,
    allocated,
    spent,
    remaining: allocated - spent,
  };
}

export async function GET(request: NextRequest) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const typeParam = searchParams.get("type");
  const sourceOrBucketParam = searchParams.get("sourceOrBucket");
  const monthParam = searchParams.get("month");
  const searchParam = searchParams.get("search")?.trim();

  if (typeParam && typeParam !== "income" && typeParam !== "expense") {
    return NextResponse.json(
      { error: "Parameter type harus income atau expense" },
      { status: 400 }
    );
  }

  let dateRange: { gte: Date; lt: Date } | null = null;
  if (monthParam) {
    dateRange = buildMonthRange(monthParam);
    if (!dateRange) {
      return NextResponse.json(
        { error: "Parameter month harus berformat YYYY-MM" },
        { status: 400 }
      );
    }
  }

  const periodWhere: Prisma.TransactionWhereInput = {
    userId: user.id,
    ...(dateRange ? { transactionDate: dateRange } : {}),
  };

  const listWhere: Prisma.TransactionWhereInput = { ...periodWhere };
  if (typeParam) {
    listWhere.type = typeParam;
  }
  if (sourceOrBucketParam) {
    listWhere.sourceOrBucket = sourceOrBucketParam;
  }
  if (searchParam) {
    listWhere.OR = [
      { title: { contains: searchParam, mode: "insensitive" } },
      { subCategory: { contains: searchParam, mode: "insensitive" } },
      { notes: { contains: searchParam, mode: "insensitive" } },
    ];
  }

  try {
    const [transactions, periodTransactions, settings] = await Promise.all([
      prisma.transaction.findMany({
        where: listWhere,
        orderBy: [{ transactionDate: "desc" }, { createdAt: "desc" }],
      }),
      prisma.transaction.findMany({
        where: periodWhere,
        select: { type: true, sourceOrBucket: true, amount: true },
      }),
      prisma.budgetSetting.upsert({
        where: { userId: user.id },
        update: {},
        create: { userId: user.id, needsPct: 50, wantsPct: 30, savingsPct: 20 },
      }),
    ]);

    let totalIncome = 0;
    let totalExpense = 0;
    const spentByBucket: Record<ExpenseBucket, number> = {
      needs: 0,
      wants: 0,
      savings: 0,
    };

    for (const tx of periodTransactions) {
      if (tx.type === "income") {
        totalIncome += tx.amount;
      } else if (tx.type === "expense") {
        totalExpense += tx.amount;
        if (
          tx.sourceOrBucket === "needs" ||
          tx.sourceOrBucket === "wants" ||
          tx.sourceOrBucket === "savings"
        ) {
          spentByBucket[tx.sourceOrBucket] += tx.amount;
        }
      }
    }

    return NextResponse.json({
      transactions,
      settings,
      summary: {
        totalIncome,
        totalExpense,
        balance: totalIncome - totalExpense,
        buckets: {
          needs: buildBucketSummary(
            totalIncome,
            settings.needsPct,
            spentByBucket.needs
          ),
          wants: buildBucketSummary(
            totalIncome,
            settings.wantsPct,
            spentByBucket.wants
          ),
          savings: buildBucketSummary(
            totalIncome,
            settings.savingsPct,
            spentByBucket.savings
          ),
        },
      },
    });
  } catch (error) {
    console.error("GET /api/transactions error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data transaksi" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Body JSON tidak valid" },
      { status: 400 }
    );
  }

  const parsed = transactionSchema.safeParse(body);
  if (!parsed.success) {
    const details = formatZodErrors(parsed.error);
    return NextResponse.json(
      { error: details.message, fieldErrors: details.fieldErrors },
      { status: 400 }
    );
  }

  try {
    const transaction = await prisma.transaction.create({
      data: {
        title: parsed.data.title,
        type: parsed.data.type,
        sourceOrBucket: parsed.data.sourceOrBucket,
        subCategory: parsed.data.subCategory,
        amount: parsed.data.amount,
        transactionDate: parsed.data.transactionDate ?? new Date(),
        notes: parsed.data.notes,
        userId: user.id,
      },
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    console.error("POST /api/transactions error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan transaksi" },
      { status: 500 }
    );
  }
}