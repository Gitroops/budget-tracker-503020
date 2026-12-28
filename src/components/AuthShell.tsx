import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface AuthShellProps {
  title: string;
  subtitle: string;
  footerText: string;
  footerLinkLabel: string;
  footerLinkHref: string;
  children: React.ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  footerText,
  footerLinkLabel,
  footerLinkHref,
  children,
}: AuthShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--paper)]">
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex w-full max-w-md items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Kas 50/30/20</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-8 sm:px-6 sm:py-12">
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-7">
          <h1 className="text-xl font-bold tracking-tight text-[var(--ink)] sm:text-2xl">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--ink-muted)]">{subtitle}</p>

          <div className="mt-6">{children}</div>
        </div>

        <p className="mt-5 text-center text-sm text-[var(--ink-muted)]">
          {footerText}{" "}
          <Link
            href={footerLinkHref}
            className="font-semibold text-[var(--accent)] underline-offset-4 hover:underline"
          >
            {footerLinkLabel}
          </Link>
        </p>
      </main>
    </div>
  );
}
