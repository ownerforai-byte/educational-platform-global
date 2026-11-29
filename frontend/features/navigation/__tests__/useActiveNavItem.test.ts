import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useActiveNavItem } from "../hooks/useActiveNavItem";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
}));

import { usePathname } from "next/navigation";

describe("useActiveNavItem", () => {
  it("returns isActive true when pathname matches href exactly", () => {
    vi.mocked(usePathname).mockReturnValue("/home");

    const { result } = renderHook(() => useActiveNavItem("/home"));
    expect(result.current.isActive).toBe(true);
  });

  it("returns isActive true when pathname starts with href/", () => {
    vi.mocked(usePathname).mockReturnValue("/subjects/physics");

    const { result } = renderHook(() => useActiveNavItem("/subjects"));
    expect(result.current.isActive).toBe(true);
  });

  it("returns isActive false when pathname does not match", () => {
    vi.mocked(usePathname).mockReturnValue("/home");

    const { result } = renderHook(() => useActiveNavItem("/subjects"));
    expect(result.current.isActive).toBe(false);
  });

  it("handles root path correctly - only matches / and /home", () => {
    vi.mocked(usePathname).mockReturnValue("/");

    const { result: resultHome } = renderHook(() => useActiveNavItem("/home"));
    expect(resultHome.current.isActive).toBe(true);

    const { result: resultRoot } = renderHook(() => useActiveNavItem("/"));
    expect(resultRoot.current.isActive).toBe(true);
  });

  it("does not match prefix overlaps like /ai-quiz when href is /ai", () => {
    vi.mocked(usePathname).mockReturnValue("/ai-quiz");

    const { result } = renderHook(() => useActiveNavItem("/ai"));
    expect(result.current.isActive).toBe(false);
  });

  it("matches /ai/tutor when href is /ai", () => {
    vi.mocked(usePathname).mockReturnValue("/ai/tutor");

    const { result } = renderHook(() => useActiveNavItem("/ai"));
    expect(result.current.isActive).toBe(true);
  });

  it("handles multiple nested paths correctly", () => {
    vi.mocked(usePathname).mockReturnValue("/class-11-notes/physics/unit-1");

    const { result } = renderHook(() =>
      useActiveNavItem("/class-11-notes")
    );
    expect(result.current.isActive).toBe(true);
  });

  it("returns object with isActive property", () => {
    vi.mocked(usePathname).mockReturnValue("/home");

    const { result } = renderHook(() => useActiveNavItem("/home"));
    expect(result.current).toHaveProperty("isActive");
    expect(typeof result.current.isActive).toBe("boolean");
  });
});
