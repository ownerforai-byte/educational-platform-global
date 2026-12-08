"use client";

import type { ReactNode } from "react";
import Link from "next/link";

/**
 * ConfidentialBlur — hides confidential details (owner email, phone, addresses,
 * infrastructure specifics) behind a blur with a "talk with owner" hint.
 *
 * Owner request 2026-12-08: "in app and web blur all confidential details —
 * if anyone need it then can talk with owner". The text stays in the DOM only
 * as blurred, select-none, aria-hidden filler (never a mailto/tel link, so the
 * value cannot be tapped or copied); the real contact channels remain on
 * /notice. `compact` fits inline sentences (a single blurred value); the block
 * variant hides whole paragraphs.
 */
export function ConfidentialBlur({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <span className="relative inline-block align-middle">
      <span
        aria-hidden="true"
        className="pointer-events-none select-none blur-[5px] opacity-60"
      >
        {children}
      </span>
      <span className="ml-1 inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted px-2 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
        confidential —
        <Link href="/notice" className="font-extrabold text-primary hover:underline">
          talk with owner
        </Link>
      </span>
    </span>
  );
}
