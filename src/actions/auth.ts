"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import {
  loginSchema,
  signUpSchema,
  updateProfileSchema,
  type AuthActionState,
} from "@/lib/auth-validation";
import { prisma } from "@/lib/prisma";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatZodErrors } from "@/lib/validation";

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    const details = formatZodErrors(parsed.error);
    return { error: details.message, fieldErrors: details.fieldErrors };
  }

  if (!getSupabaseConfig()) {
    return {
      error:
        "Konfigurasi Supabase belum lengkap. Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di file .env.",
    };
  }

  const { fullName, email, password } = parsed.data;
  let shouldRedirect = false;

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });

    if (error) {
      console.error("[SIGNUP_ERROR]", error);
      return { error: error.message };
    }

    if (!data.user) {
      return { error: "Akun gagal dibuat. Silakan coba lagi." };
    }

    await prisma.profile.upsert({
      where: { id: data.user.id },
      update: { email, fullName },
      create: { id: data.user.id, email, fullName },
    });

    if (!data.session) {
      return {
        success:
          "Akun berhasil dibuat. Periksa kotak masuk email Anda untuk verifikasi sebelum masuk.",
      };
    }

    shouldRedirect = true;
  } catch (error) {
    console.error("[SIGNUP_ERROR]", error);
    return {
      error: error instanceof Error ? error.message : String(error),
    };
  }

  if (shouldRedirect) {
    revalidatePath("/", "layout");
    redirect("/account");
  }

  return {};
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    const details = formatZodErrors(parsed.error);
    return { error: details.message, fieldErrors: details.fieldErrors };
  }

  if (!getSupabaseConfig()) {
    return {
      error:
        "Konfigurasi Supabase belum lengkap. Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di file .env.",
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      if (error.message.toLowerCase().includes("email not confirmed")) {
        return {
          error:
            "Email belum diverifikasi. Silakan cek kotak masuk email Anda terlebih dahulu.",
        };
      }
      return { error: "Email atau kata sandi salah." };
    }
  } catch (error) {
    console.error("loginAction error:", error);
    return { error: "Gagal menghubungi layanan autentikasi. Coba lagi." };
  }

  revalidatePath("/", "layout");
  redirect("/account");
}

export async function logoutAction(): Promise<void> {
  if (getSupabaseConfig()) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch (error) {
      console.error("logoutAction error:", error);
    }
  }

  revalidatePath("/", "layout");
  redirect("/login");
}

export async function updateProfileAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!getSupabaseConfig()) {
    return {
      error:
        "Konfigurasi Supabase belum lengkap. Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di file .env.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const parsed = updateProfileSchema.safeParse({
    fullName: formData.get("fullName"),
  });

  if (!parsed.success) {
    const details = formatZodErrors(parsed.error);
    return { error: details.message, fieldErrors: details.fieldErrors };
  }

  try {
    await prisma.profile.upsert({
      where: { id: user.id },
      update: {
        fullName: parsed.data.fullName,
        email: user.email ?? "",
      },
      create: {
        id: user.id,
        email: user.email ?? "",
        fullName: parsed.data.fullName,
      },
    });

    revalidatePath("/account");
    return { success: "Nama lengkap berhasil diperbarui." };
  } catch (error) {
    console.error("updateProfileAction error:", error);
    return {
      error:
        "Gagal memperbarui profil. Pastikan tabel profiles sudah tersedia di database.",
    };
  }
}

export async function deleteAccountAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!getSupabaseConfig()) {
    return {
      error:
        "Konfigurasi Supabase belum lengkap. Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di file .env.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const confirmText = String(formData.get("confirmText") ?? "").trim();
  if (confirmText !== "HAPUS") {
    return { error: 'Ketik "HAPUS" untuk mengonfirmasi penghapusan akun.' };
  }

  try {
    const adminClient = createSupabaseAdminClient();

    try {
      await prisma.profile.delete({ where: { id: user.id } });
    } catch (error) {
      if (
        !(
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2025"
        )
      ) {
        throw error;
      }
    }

    const { error: deleteUserError } =
      await adminClient.auth.admin.deleteUser(user.id);

    if (deleteUserError) {
      console.error("[DELETE_ACCOUNT_ERROR]", deleteUserError);
      return {
        error: `Gagal menghapus akun autentikasi: ${deleteUserError.message}`,
      };
    }
  } catch (error) {
    console.error("[DELETE_ACCOUNT_ERROR]", error);
    return {
      error: error instanceof Error ? error.message : String(error),
    };
  }

  try {
    await supabase.auth.signOut();
  } catch (error) {
    console.error("[DELETE_ACCOUNT_SIGNOUT_ERROR]", error);
  }

  revalidatePath("/", "layout");
  redirect("/login");
}