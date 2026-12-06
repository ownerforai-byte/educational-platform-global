import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isOwnerAccount } from "@/lib/owner";
import type { SessionUser } from "@/types/api";

async function fetchServerSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("sb-access-token")?.value;
  if (!accessToken) return null;

  // Server-side: call the app's own /api proxy, which resolves the backend
  // origin (NEXT_PUBLIC_API_URL with its configured fallback) in one place.
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const apiBase = origin.replace(/\/+$/, "");

  try {
    const res = await fetch(`${apiBase}/api/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Cookie: `sb-access-token=${encodeURIComponent(accessToken)}`,
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { user?: SessionUser | null };
    return data.user ?? null;
  } catch (error) {
    console.error("Auth check failed:", error);
    return null;
  }
}

export async function requireOwnerEmail(): Promise<SessionUser> {
  const user = await fetchServerSessionUser();
  if (!user || !isOwnerAccount(user)) {
    redirect("/login");
  }
  return user;
}

export async function requireTierAccess(
  _minTier: "member" | "plus" | "pro" | "owner",
): Promise<SessionUser> {
  const user = await fetchServerSessionUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}
