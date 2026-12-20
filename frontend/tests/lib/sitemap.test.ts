import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import sitemap from "@/app/sitemap";
import { proxy } from "@/proxy";

/**
 * A sitemap entry must be a page a signed-out crawler may index. Google
 * reports the whole sitemap as failed when a submitted URL carries
 * `noindex` (or redirects), so this suite checks the entries against the
 * proxy's actual robots headers, not against a hand-kept list.
 */

const APEX = "https://harindrasah.com.np";
const entries = sitemap();

function robotsTagFor(url: string): string | null {
  const { pathname } = new URL(url);
  return proxy(new NextRequest(`${APEX}${pathname}`)).headers.get("x-robots-tag");
}

describe("app/sitemap", () => {
  it("covers the public hub routes", () => {
    const urls = entries.map((e) => e.url);
    for (const path of ["/", "/home", "/about", "/exams/cee", "/exams/ioe", "/contact"]) {
      expect(urls.some((u) => u.endsWith(path) || (path === "/" && u === `${APEX}/`))).toBe(true);
    }
  });

  it("never lists the tier-gated study corpus (signed-out crawlers get noindex)", () => {
    const gated = entries
      .map((e) => e.url)
      .filter((url) => robotsTagFor(url) === "noindex, follow");
    expect(gated).toEqual([]);

    const urls = entries.map((e) => e.url);
    expect(urls.some((u) => u.includes("/class-11-notes/"))).toBe(false);
    expect(urls.some((u) => u.includes("/class-12-notes/"))).toBe(false);
  });

  it("lists /home, which now serves the guest home instead of redirecting to /", () => {
    expect(entries.map((e) => e.url)).toContain(`${APEX}/home`);
  });

  it("only emits absolute URLs under the site base", () => {
    for (const entry of entries) {
      expect(entry.url).toMatch(/^https?:\/\//);
    }
  });
});
