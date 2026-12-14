"use client";

import type { ReactNode } from "react";

/**
 * LegalBlurGate - formerly hid infrastructure details behind a
 * "Talk with owner" overlay. Owner request 2026-12-14: remove the blur and the
 * CONFIDENTIAL overlay, since it was hiding the public contact details.
 *
 * Kept as a pass-through so every legal page that renders it keeps working;
 * the content is shown plainly, exactly as written.
 */
export function LegalBlurGate({
  children,
}: {
  children: ReactNode;
  compact?: boolean;
}) {
  return <>{children}</>;
}
