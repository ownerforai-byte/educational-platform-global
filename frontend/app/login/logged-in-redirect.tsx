"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { tierHomePathFor } from "@/lib/core/access-level";

/** Redirect signed-in viewers from auth pages to their tier home. */
export function LoggedInRedirect() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      // Auth screens never render to a signed-in viewer; ignore external next paths.
      router.replace(tierHomePathFor(user));
    }
  }, [isLoading, user, router]);

  return null;
}
