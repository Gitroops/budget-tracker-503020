<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# CLAUDE.md — Budget Tracker (50/30/20 Custom Ratio)

## 1. Stack (Terkunci)

- Framework: Next.js (App Router) + TypeScript + Tailwind CSS
- Database & ORM: PostgreSQL (Supabase) + Prisma ORM
- Validation & Icons: Zod + lucide-react
- OS: Windows (CMD/PowerShell)

## 2. Aturan Bisnis Inti

- **Transaksi Masuk (`income`):** Sumber (`Gaji`, `Uang Bulanan`, `THR`, `Freelance`, `Lainnya`). Dana otomatis terbagi secara dinamis berdasarkan rasio aktif di tabel `budget_settings`.
- **Transaksi Keluar (`expense`):** Wajib memilih kantong/bucket (`needs`, `wants`, `savings`).
- **Rasio Kustom:** Default 50/30/20, bisa diubah user via modal. Validasi wajib: `needsPct + wantsPct + savingsPct === 100`.
- **Kalkulasi Dinamis:** Sisa kantong = `(Total Income * pct / 100) - Total Expense (bucket)`.

## 3. Arsitektur & Token Efficiency

- `src/app/` → Halaman UI & API Routes (`src/app/api/...`).
- `src/lib/` → `prisma.ts` (singleton client), `validation.ts` (skema Zod), `format.ts` (format Rupiah).
- `src/components/` → Komponen UI modular (maks 300 baris per file).
- Jangan membaca `node_modules`, `.next`, `.git`, atau `package-lock.json`.
- Gunakan perubahan terfokus; jangan rewrite file penuh jika hanya ubah sebagian kecil.
- UI/UX wajib ikuti standar `antislop-ui` dan `antislop-layoutmobile`. Jangan pakai emoji sebagai ikon.

## 4. Security & Verifikasi

- Validasi semua input API dengan Zod. Jangan pernah commit `.env`.
- Jangan jalankan `git push` atau migrasi destruktif tanpa konfirmasi.
- Setelah selesai satu fitur, jalankan `npm run build` (atau `npx tsc --noEmit`) untuk cek nol error.
