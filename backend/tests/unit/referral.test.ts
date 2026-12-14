import { describe, expect, test } from "vitest";
import {
  formatReferralCode,
  normalizeReferralCode,
  referralCodeFromEmail,
  normalizeReferralEmail,
  REFERRAL_CODE_PREFIX,
} from "../../src/db/repositories/referral.repository";
import { REFERRAL_REWARD_SPARKS } from "../../src/services/referral.service";

/**
 * The referral code is derived from the account EMAIL, so these are the rules
 * that decide who a code belongs to. They are pure functions — no DB, no network
 * — which is exactly why they are worth pinning: a change here silently
 * re-points every existing invite link.
 */
describe("referral code derivation", () => {
  test("is deterministic for the same address", () => {
    const a = referralCodeFromEmail("aarav@example.com");
    const b = referralCodeFromEmail("aarav@example.com");
    expect(a).toBe(b);
  });

  test("reads like an API key: RN prefix plus 16 base32 characters", () => {
    const code = referralCodeFromEmail("aarav@example.com");
    expect(code.startsWith(REFERRAL_CODE_PREFIX)).toBe(true);
    expect(code).toHaveLength(REFERRAL_CODE_PREFIX.length + 16);
    expect(code).toMatch(/^RN[0-9A-HJKMNP-TV-Z]{16}$/);
  });

  test("omits the characters people misread aloud (I, L, O, U)", () => {
    // Sample many addresses so the alphabet is exercised, not just one draw.
    const codes = Array.from({ length: 200 }, (_v, i) =>
      referralCodeFromEmail(`student${i}@example.com`),
    ).join("");
    expect(codes).not.toMatch(/[ILOU]/);
  });

  test("ignores case and surrounding whitespace", () => {
    expect(referralCodeFromEmail("  Aarav@Example.COM ")).toBe(
      referralCodeFromEmail("aarav@example.com"),
    );
  });

  test("differs for different addresses", () => {
    expect(referralCodeFromEmail("aarav@example.com")).not.toBe(
      referralCodeFromEmail("sita@example.com"),
    );
  });

  test("never contains the address itself", () => {
    const email = "aarav@example.com";
    const code = referralCodeFromEmail(email);
    expect(code.toLowerCase()).not.toContain("aarav");
    expect(code).not.toContain("@");
  });

  test("returns empty for an empty address", () => {
    expect(referralCodeFromEmail("")).toBe("");
    expect(referralCodeFromEmail("   ")).toBe("");
  });

  test("normalizeReferralEmail lowercases and trims", () => {
    expect(normalizeReferralEmail("  Aarav@Example.com ")).toBe("aarav@example.com");
  });
});

describe("referral code display", () => {
  test("groups the body in fours behind the prefix", () => {
    expect(formatReferralCode("RN7K9MP2QL4VB8NZ3X")).toBe("RN 7K9M P2QL 4VB8 NZ3X");
  });

  test("is cosmetic only — the canonical value has no spaces", () => {
    const canonical = referralCodeFromEmail("aarav@example.com");
    expect(formatReferralCode(canonical).replace(/ /g, "")).toBe(canonical);
  });

  test("returns empty for empty input", () => {
    expect(formatReferralCode("")).toBe("");
  });
});

describe("referral code input normalisation", () => {
  test("accepts a bare code", () => {
    expect(normalizeReferralCode("RN7K9MP2QL4VB8NZ3X")).toBe("RN7K9MP2QL4VB8NZ3X");
  });

  test("accepts the spaced display form", () => {
    expect(normalizeReferralCode("RN 7K9M P2QL 4VB8 NZ3X")).toBe("RN7K9MP2QL4VB8NZ3X");
  });

  test("uppercases a lowercased code", () => {
    expect(normalizeReferralCode("rn7k9mp2ql4vb8nz3x")).toBe("RN7K9MP2QL4VB8NZ3X");
  });

  test("strips punctuation a paste may drag in", () => {
    expect(normalizeReferralCode("RN-7K9M-P2QL-4VB8-NZ3X")).toBe("RN7K9MP2QL4VB8NZ3X");
  });

  test("pulls the code out of an invite link", () => {
    expect(normalizeReferralCode("https://harindrasah.com.np/signup?ref=RN7K9MP2QL4VB8NZ3X")).toBe(
      "RN7K9MP2QL4VB8NZ3X",
    );
  });

  test("pulls the code out of a path-style link", () => {
    expect(normalizeReferralCode("https://harindrasah.com.np/r/RN7K9MP2QL4VB8NZ3X")).toBe(
      "RN7K9MP2QL4VB8NZ3X",
    );
  });

  test("returns empty for empty or junk input", () => {
    expect(normalizeReferralCode("")).toBe("");
    expect(normalizeReferralCode(null)).toBe("");
    expect(normalizeReferralCode(undefined)).toBe("");
    expect(normalizeReferralCode("   ")).toBe("");
  });

  test("caps absurdly long input", () => {
    expect(normalizeReferralCode("A".repeat(200)).length).toBeLessThanOrEqual(32);
  });
});

describe("referral reward", () => {
  test("is 500 sparks per side", () => {
    expect(REFERRAL_REWARD_SPARKS).toBe(500);
  });
});

/**
 * The code is derived from the email so a code can be traced back to the account
 * that owns it — but the derivation must not be reversible by looking at the
 * code, and the code must not carry the address in any readable form. These are
 * the properties that let the code be shown publicly.
 */
describe("the code does not expose the email", () => {
  const emails = [
    "aarav@example.com",
    "sita.rai@gmail.com",
    "a@b.co",
    "very.long.address.with.dots@subdomain.example.org",
  ];

  test("no local part, full domain or address separator appears in the code", () => {
    for (const email of emails) {
      const code = referralCodeFromEmail(email).toLowerCase();
      const [local, domain] = email.toLowerCase().split("@");
      // Only meaningful for a local part long enough that a match would be
      // leakage rather than coincidence: a 1–3 character fragment ("a", "co")
      // occurs in base32 output by chance. The whole domain and the separators
      // are asserted for every address.
      if (local.length >= 4) expect(code).not.toContain(local);
      expect(code).not.toContain(domain);
      expect(code).not.toContain("@");
      expect(code).not.toContain(".");
    }
  });

  test("is a fixed shape regardless of the address", () => {
    for (const email of emails) {
      const code = referralCodeFromEmail(email);
      expect(code).toMatch(/^RN[0-9A-HJKMNP-TV-Z]{16}$/);
    }
  });

  test("is still reversible server-side, which is what makes it trackable", () => {
    // The same address always yields the same code, so a code can be matched
    // back to its owner by hashing candidate addresses — without the code ever
    // revealing one.
    for (const email of emails) {
      expect(referralCodeFromEmail(email)).toBe(referralCodeFromEmail(email.toUpperCase()));
    }
  });
});
