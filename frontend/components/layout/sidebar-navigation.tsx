"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogIn, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSession } from "@/features/auth/hooks/use-session";
import { StudyMenuList } from "./study-menu-list";

interface SidebarNavigationProps {
  collapsed?: boolean;
}

export function SidebarNavigation({ collapsed = false }: SidebarNavigationProps) {
  const { user: cachedUser, logoutUser } = useSession();
  // The session can hydrate from the client cache on the first render, which
  // the server never sees. Treat the viewer as signed out until mounted so the
  // first client pass matches the server HTML (no sidebar hydration mismatch).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const user = mounted ? cachedUser : null;
  const isLoggedIn = !!user;

  return (
    <nav aria-label="Sidebar navigation" className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex h-14 items-center justify-between px-4 border-b border-border/40 shrink-0">
        <Link href="/home" aria-label="Ravikisan’s Platform" className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/70 shadow-md shadow-primary/20">
            <span className="text-xs font-extrabold text-white">R</span>
          </div>
          {!collapsed && (
            <span className="font-bold text-xs tracking-tight text-foreground whitespace-nowrap">
              Ravikisan&apos;s Platform
            </span>
          )}
        </Link>
      </div>

      {/* Nav sections */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-2 py-3 space-y-1">
        <StudyMenuList viewer={user ?? null} rail={collapsed} />
      </div>

      {/* Bottom action */}
      <div className="border-t border-border/40 p-2.5 shrink-0">

        {isLoggedIn ? (
          <button
            onClick={() => void logoutUser()}
            title={collapsed ? "Log out" : undefined}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all",
              collapsed && "justify-center"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="whitespace-nowrap">Log out</span>}
          </button>
        ) : (
          <Link
            href="/login"
            title={collapsed ? "Login" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-all",
              collapsed && "justify-center"
            )}
          >
            <LogIn className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="whitespace-nowrap">Login</span>}
          </Link>
        )}
      </div>
    </nav>
  );
}
