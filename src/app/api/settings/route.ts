import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { budgetSettingSchema, formatZodErrors } from "@/lib/validation";

const DEFAULT_BUDGET_SETTING = {
  needsPct: 50,
  wantsPct: 30,
  savingsPct: 20,
} as const;

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const settings = await prisma.budgetSetting.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        needsPct: DEFAULT_BUDGET_SETTING.needsPct,
        wantsPct: DEFAULT_BUDGET_SETTING.wantsPct,
        savingsPct: DEFAULT_BUDGET_SETTING.savingsPct,
      },
    });

    return NextResponse.json(settings);
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil pengaturan rasio anggaran" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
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

  const parsed = budgetSettingSchema.safeParse(body);
  if (!parsed.success) {
    const details = formatZodErrors(parsed.error);
    return NextResponse.json(
      { error: details.message, fieldErrors: details.fieldErrors },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.budgetSetting.upsert({
      where: { userId: user.id },
      update: {
        needsPct: parsed.data.needsPct,
        wantsPct: parsed.data.wantsPct,
        savingsPct: parsed.data.savingsPct,
      },
      create: {
        userId: user.id,
        needsPct: parsed.data.needsPct,
        wantsPct: parsed.data.wantsPct,
        savingsPct: parsed.data.savingsPct,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/settings error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui pengaturan rasio anggaran" },
      { status: 500 }
    );
  }
}