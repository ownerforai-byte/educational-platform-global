"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "@/features/auth/hooks/use-session";
import { GuestSignInNote } from "./guest-signin-note";
import { VerifyingStatus } from "./verifying-status";

const PUBLIC_PATHS = ["/home", "/plans", "/onboarding", "/ai/community"] as const;

// Entrance-hub INTRO pages only: the deeper study hubs (/exams/cee/biology,
// /exams/ioe/mathematics, …) stay behind the account gate.
const PUBLIC_EXACT_PATHS = ["/exams", "/exams/cee", "/exams/ioe"] as const;

const PROTECTED_COMMUNITY_PATHS = [
  "/ai/community/new",
  "/ai/community/me",
  "/ai/community/notifications",
  "/ai/community/chat",
  "/ai/community/done",
] as const;

function isProtectedSubpath(path: string): boolean {
  if (PROTECTED_COMMUNITY_PATHS.some((p) => path === p || path.startsWith(`${p}/`))) {
    return true;
  }
  return /^\/ai\/community\/posts\/[^/]+\/edit$/.test(path);
}

function isPublicPath(pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (isProtectedSubpath(path)) return false;
  if ((PUBLIC_EXACT_PATHS as readonly string[]).includes(path)) return true;
  return PUBLIC_PATHS.some((p) => path === p || path.startsWith(`${p}/`));
}

export function RequireAccount({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const { user, isLoading } = useSession();

  if (isPublicPath(pathname)) return <>{children}</>;
  if (isLoading) return <AccountPending />;
  if (user) return <>{children}</>;
  return <AccountLock />;
}

function AccountPending() {
  return (
    <div data-testid="account-pending" className="flex min-h-[50vh] items-center justify-center">
      <VerifyingStatus label="Checking your access" />
    </div>
  );
}

function AccountLock() {
  return (
    <div data-testid="account-lock">
      <GuestSignInNote variant="embedded" />
    </div>
  );
}
