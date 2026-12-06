import { describe, it, expect, beforeEach } from "vitest";
import { clearTierCookie, readTierCookie } from "@/lib/auth/tier-cookie";

/**
 * The `rn-tier` cookie is the readable tier hint set beside the httpOnly
 * session cookie on sign-in. It only steers landing/routing; gates always
 * re-check the server session.
 */
describe("tier cookie", () => {
  beforeEach(() => {
    document.cookie = "rn-tier=; Path=/; Max-Age=0";
  });

  it("defaults to guest when absent", () => {
    expect(readTierCookie()).toBe("guest");
  });

  it("reads each known tier", () => {
    for (const tier of ["member", "plus", "pro", "owner"] as const) {
      document.cookie = `rn-tier=${tier}; Path=/`;
      expect(readTierCookie()).toBe(tier);
    }
  });

  it("ignores an unknown value instead of trusting it", () => {
    document.cookie = "rn-tier=superadmin; Path=/";
    expect(readTierCookie()).toBe("guest");
  });

  it("clears on sign-out", () => {
    document.cookie = "rn-tier=pro; Path=/";
    clearTierCookie();
    expect(readTierCookie()).toBe("guest");
  });
});
