"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { ChevronRight, Menu, X } from "lucide-react";
import { platformLinks } from "@/lib/core/platform-links";

/**
 * Phone/tablet navigation for public information pages: a Menu button opens a
 * slide-in drawer over a dimmed backdrop. Desktop keeps the inline links in
 * the header, so this renders below md only. Behavior mirrors
 * components/layout/mobile-nav.tsx: portaled to body (the sticky header would
 * trap position:fixed), Escape closes, focus is trapped, and the page behind
 * cannot scroll while the drawer is open.
 */
export function PublicNav({ current }: { current: string }) {
  const [openPath, setOpenPath] = useState<string | null>(null);
  const pathname = usePathname();
  const open = openPath === pathname;
  const setOpen = (next: boolean) => setOpenPath(next ? pathname : null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpenPath(null);
      }
      if (e.key === "Tab") {
        const controls = Array.from(
          panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), [tabindex="0"]') ?? [],
        );
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (!first || !last) {
          e.preventDefault();
          return;
        }
        if (e.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || document.activeElement === panelRef.current)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const body = document.body;
    const previousOverflow = body.style.overflow;
    body.style.overflow = "hidden";
    panelRef.current?.focus();
    const trigger = triggerRef.current;
    return () => {
      document.removeEventListener("keydown", onKey);
      body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open information menu"
        aria-expanded={open}
        aria-controls="public-info-drawer"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border/70 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:hidden"
      >
        <Menu className="h-4 w-4" />
      </button>

      {open && typeof document !== "undefined"
        ? createPortal(
            <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Platform information">
              <div
                className="absolute inset-0 touch-none overscroll-none bg-black/60 backdrop-blur-sm animate-backdrop-in"
                onClick={() => setOpen(false)}
                aria-hidden="true"
              />
              <div
                ref={panelRef}
                tabIndex={-1}
                id="public-info-drawer"
                className="absolute left-0 top-0 flex h-full w-72 max-w-[85vw] animate-slide-in-left flex-col border-r border-border bg-card shadow-2xl focus:outline-none"
              >
                <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
                  <span className="text-sm font-bold tracking-tight">Information</span>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close information menu"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <nav aria-label="Platform information" className="flex-1 overflow-y-auto overscroll-contain p-2">
                  {platformLinks.map(([label, href]) => {
                    const active = current === href;
                    return (
                      <Link
                        key={href}
                        href={href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors ${active ? "bg-primary/10 font-semibold text-primary" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"}`}
                      >
                        {label}
                        <ChevronRight aria-hidden="true" className={`h-4 w-4 ${active ? "text-primary" : "text-muted-foreground/50"}`} />
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
