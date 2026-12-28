import { z } from "zod";

export const fullNameSchema = z
  .string()
  .trim()
  .min(2, "Nama lengkap minimal 2 karakter")
  .max(100, "Nama lengkap maksimal 100 karakter");

export const signUpSchema = z.object({
  fullName: fullNameSchema,
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email wajib diisi")
    .email("Format email tidak valid"),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter")
    .max(128, "Kata sandi maksimal 128 karakter"),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email wajib diisi")
    .email("Format email tidak valid"),
  password: z.string().min(1, "Kata sandi wajib diisi"),
});

export const updateProfileSchema = z.object({
  fullName: fullNameSchema,
});

export interface AuthActionState {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[]>;
}
