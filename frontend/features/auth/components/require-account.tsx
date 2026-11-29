"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "@/features/auth/hooks/use-session";
import { GuestSignInNote } from "./guest-signin-note";
import { VerifyingStatus } from "./verifying-status";

const PUBLIC_PATHS = ["/home", "/plans", "/onboarding", "/ai/community"] as const;

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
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
