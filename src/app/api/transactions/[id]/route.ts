import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  formatZodErrors,
  transactionPartialSchema,
  transactionSchema,
} from "@/lib/validation";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: NextRequest, context: RouteContext) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id.trim()) {
    return NextResponse.json(
      { error: "ID transaksi tidak valid" },
      { status: 400 }
    );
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

  const partialParsed = transactionPartialSchema.safeParse(body);
  if (!partialParsed.success) {
    const details = formatZodErrors(partialParsed.error);
    return NextResponse.json(
      { error: details.message, fieldErrors: details.fieldErrors },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.transaction.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Transaksi tidak ditemukan" },
        { status: 404 }
      );
    }

    const merged = {
      title: partialParsed.data.title ?? existing.title,
      type: partialParsed.data.type ?? existing.type,
      sourceOrBucket:
        partialParsed.data.sourceOrBucket ?? existing.sourceOrBucket,
      subCategory:
        partialParsed.data.subCategory !== undefined
          ? partialParsed.data.subCategory
          : existing.subCategory,
      amount: partialParsed.data.amount ?? existing.amount,
      transactionDate:
        partialParsed.data.transactionDate ?? existing.transactionDate,
      notes:
        partialParsed.data.notes !== undefined
          ? partialParsed.data.notes
          : existing.notes,
    };

    const validated = transactionSchema.safeParse(merged);
    if (!validated.success) {
      const details = formatZodErrors(validated.error);
      return NextResponse.json(
        { error: details.message, fieldErrors: details.fieldErrors },
        { status: 400 }
      );
    }

    const updated = await prisma.transaction.update({
      where: { id: existing.id },
      data: {
        title: validated.data.title,
        type: validated.data.type,
        sourceOrBucket: validated.data.sourceOrBucket,
        subCategory: validated.data.subCategory,
        amount: validated.data.amount,
        transactionDate:
          validated.data.transactionDate ?? existing.transactionDate,
        notes: validated.data.notes,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/transactions/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui transaksi" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id.trim()) {
    return NextResponse.json(
      { error: "ID transaksi tidak valid" },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.transaction.findFirst({
      where: { id, userId: user.id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Transaksi tidak ditemukan" },
        { status: 404 }
      );
    }

    await prisma.transaction.delete({ where: { id: existing.id } });
    return NextResponse.json({
      message: "Transaksi berhasil dihapus",
      id,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "Transaksi tidak ditemukan" },
        { status: 404 }
      );
    }

    console.error("DELETE /api/transactions/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus transaksi" },
      { status: 500 }
    );
  }
}