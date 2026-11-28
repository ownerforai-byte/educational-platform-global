import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft, ShieldCheck, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function AuthShell({
  title,
  subtitle,
  children,
  className,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <main className={cn("auth-shell relative isolate min-h-svh overflow-hidden bg-background text-foreground", className)}>
      <div className="auth-shell-aurora pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div className="auth-shell-grid pointer-events-none absolute inset-0 -z-10 opacity-60" aria-hidden="true" />
      <div className="pointer-events-none absolute left-[8%] top-[16%] -z-10 hidden h-40 w-40 rounded-full bg-[#D2223D]/10 blur-3xl lg:block" aria-hidden="true" />
      <div className="pointer-events-none absolute bottom-[10%] right-[8%] -z-10 hidden h-52 w-52 rounded-full bg-sky-400/10 blur-3xl lg:block" aria-hidden="true" />

      <div className="mx-auto flex min-h-svh w-full max-w-md flex-col px-4 py-5 sm:px-6 sm:py-8">
        <Link
          href="/home"
          aria-label="Back to home"
          transitionTypes={["auth-back"]}
          className="auth-back-button group flex h-11 w-11 items-center justify-center rounded-full border border-border/70 bg-card/70 text-[#D2223D] shadow-sm backdrop-blur-xl transition-all duration-200 motion-safe:hover:-translate-x-0.5 hover:border-[#D2223D]/30 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2223D] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ChevronLeft className="h-5 w-5 transition-transform duration-200 motion-safe:group-hover:-translate-x-0.5" aria-hidden="true" />
        </Link>

        <Link
          href="/"
          transitionTypes={["auth-back"]}
          className="auth-brand group mx-auto mt-5 flex items-center justify-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2223D] focus-visible:ring-offset-4 focus-visible:ring-offset-background sm:mt-7"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E44B62] to-[#B81C33] text-lg font-extrabold text-white shadow-lg shadow-[#D2223D]/25 transition-transform duration-300 motion-safe:group-hover:-rotate-3 motion-safe:group-hover:scale-105">
            V
          </span>
          <span className="text-[27px] font-extrabold tracking-tight text-[#D2223D]">Verner</span>
        </Link>

        <section className="auth-card relative mt-7 flex-1 overflow-hidden rounded-[28px] border border-border/70 bg-card/85 p-5 shadow-[0_28px_80px_-32px_rgba(15,23,42,0.35)] backdrop-blur-xl sm:mt-8 sm:p-7">
          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#D2223D]/60 to-transparent" aria-hidden="true" />
          <header className="auth-card-heading text-center">
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#D2223D]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Your NEB study space
            </p>
            <h1 className="mt-3 text-[28px] font-extrabold leading-tight tracking-tight sm:text-[32px]">
              {title}
            </h1>
            <p className="mx-auto mt-2.5 max-w-sm text-[14px] leading-relaxed text-muted-foreground">
              {subtitle}
            </p>
          </header>

          <div className="auth-panel-content mt-7">{children}</div>
        </section>

        <p className="auth-trust mt-5 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
          Secure access. Your progress stays with you.
        </p>
      </div>
    </main>
  );
}
