import { beforeEach, describe, expect, test, vi } from "vitest";

const referralMocks = vi.hoisted(() => ({
  profileRow: null as { id: string; email: string; referral_code: string; full_name?: string } | null,
  rpc: vi.fn(),
}));

vi.mock("../../src/db/supabase", () => ({
  supabaseAdmin: {
    from: () => ({
      select: () => ({
        like: async () => ({ data: [], error: null }),
      }),
      upsert: async () => ({ error: null }),
    }),
  },
}));

vi.mock("../../src/db/repositories/base.repository.js", () => ({
  isMissingTable: () => false,
  getAdminClient: () => ({
    rpc: referralMocks.rpc,
    from: (table: string) => {
      if (table === "profiles") {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({ data: referralMocks.profileRow, error: null }),
            }),
            not: () => ({
              limit: async () => ({
                data: referralMocks.profileRow ? [referralMocks.profileRow] : [],
                error: null,
              }),
            }),
          }),
        };
      }
      return {
        select: () => ({
          eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
        }),
      };
    },
  }),
}));


vi.mock("../../src/db/repositories/user.repository.js", () => ({
  getProfileAccessRow: async () => null,
  updateProfileFields: async () => ({ error: null }),
}));

import {
  formatReferralCode,
  normalizeReferralCode,
  parseReferralCode,
  referralCodeFromEmail,
  referralCodeWithDevice,
  referralDeviceTag,
  normalizeReferralEmail,
  REFERRAL_ACCOUNT_CODE_LENGTH,
  REFERRAL_CODE_PREFIX,
  REFERRAL_DEVICE_TAG_LENGTH,
} from "../../src/db/repositories/referral.repository";
import {
  bindReferralDevice,
  resetDeviceSignupMemory,
} from "../../src/utils/deviceSignup";
import {
  applyReferral,
  REFERRAL_REWARD_SPARKS,
} from "../../src/services/referral.service";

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

  test("is a 12-character chronological Crockford base32 code", () => {
    const issued = "2026-03-01T00:00:00Z";
    const code = referralCodeFromEmail("aarav@example.com", issued);
    expect(code).toHaveLength(12);
    expect(code).toMatch(/^[0-9A-HJKMNP-TV-Z]{12}$/);
    expect(referralCodeFromEmail("aarav@example.com", issued)).toBe(code);
    expect(
      referralCodeFromEmail("aarav@example.com", "2026-01-01T00:00:00Z") <
        referralCodeFromEmail("aarav@example.com", "2026-06-01T00:00:00Z"),
    ).toBe(true);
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
  test("is 100 sparks per side", () => {
    expect(REFERRAL_REWARD_SPARKS).toBe(100);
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
      expect(code).toMatch(/^[0-9A-HJKMNP-TV-Z]{12}$/);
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

describe("device-tagged referral codes and cross-device enforcement", () => {
  beforeEach(() => {
    resetDeviceSignupMemory();
    referralMocks.rpc.mockReset().mockResolvedValue({ data: "rewarded", error: null });
    const referrerEmail = "inviter@example.com";
    referralMocks.profileRow = {
      id: "referrer-1",
      email: referrerEmail,
      referral_code: referralCodeFromEmail(referrerEmail),
      full_name: "Inviter",
    };
  });

  test("embeds an 8-char device tag and parses both 26-char and legacy 18-char codes", () => {
    const issued = "2026-03-01T00:00:00Z";
    const base = referralCodeFromEmail("inviter@example.com", issued);
    const tag = referralDeviceTag("web-device-aaa-1111");
    expect(tag).toMatch(/^[0-9A-HJKMNP-TV-Z]{8}$/);
    expect(tag).not.toBe(referralDeviceTag("web-device-bbb-2222"));

    const current = referralCodeWithDevice("inviter@example.com", "web-device-aaa-1111", issued);
    expect(current).toBe(base);
    expect(current).toHaveLength(12);

    const legacyBase = "RN7K9MP2Q4VB8NZ3XW";
    const legacyFull = `${legacyBase}${tag}`;
    expect(legacyFull).toHaveLength(REFERRAL_ACCOUNT_CODE_LENGTH + REFERRAL_DEVICE_TAG_LENGTH);

    const parsedFull = parseReferralCode(formatReferralCode(legacyFull));
    expect(parsedFull).toEqual({ normalized: legacyFull, accountCode: legacyBase, deviceTag: tag });

    const parsedLegacy = parseReferralCode(legacyBase);
    expect(parsedLegacy).toEqual({ normalized: legacyBase, accountCode: legacyBase, deviceTag: null });

    expect(formatReferralCode(legacyFull)).toMatch(
      /^RN [0-9A-HJKMNP-TV-Z]{4} [0-9A-HJKMNP-TV-Z]{4} [0-9A-HJKMNP-TV-Z]{4} [0-9A-HJKMNP-TV-Z]{4} [0-9A-HJKMNP-TV-Z]{4} [0-9A-HJKMNP-TV-Z]{4}$/,
    );
  });

  test("rejects same_device when embedded device tag matches redeemer device", async () => {
    const creatorDevice = "web-device-same-1234";
    const legacyBase = "RN7K9MP2Q4VB8NZ3XW";
    referralMocks.profileRow!.referral_code = legacyBase;
    const fullCode = `${legacyBase}${referralDeviceTag(creatorDevice)}`;

    const outcome = await applyReferral({
      userId: "friend-2",
      email: "friend@example.com",
      code: fullCode,
      deviceIds: [creatorDevice],
    });

    expect(outcome).toEqual({ status: "same_device" });
    expect(referralMocks.rpc).not.toHaveBeenCalled();
  });

  test("rejects same_device even if 8-char device suffix is stripped when device is bound to referrer", async () => {
    const creatorDevice = "and-device-bound-5678";
    await bindReferralDevice(creatorDevice, "referrer-1");
    const legacyCode = referralCodeFromEmail("inviter@example.com");

    const outcome = await applyReferral({
      userId: "friend-2",
      email: "friend@example.com",
      code: legacyCode,
      deviceIds: [creatorDevice],
    });

    expect(outcome).toEqual({ status: "same_device" });
    expect(referralMocks.rpc).not.toHaveBeenCalled();
  });

  test("rewards both sides when redeemed from a different device", async () => {
    const creatorDevice = "web-device-owner-1111";
    const friendDevice = "and-device-friend-9999";
    await bindReferralDevice(creatorDevice, "referrer-1");
    const fullCode = referralCodeWithDevice("inviter@example.com", creatorDevice);

    const outcome = await applyReferral({
      userId: "friend-2",
      email: "friend@example.com",
      code: fullCode,
      deviceIds: [friendDevice],
    });

    expect(outcome).toEqual({
      status: "rewarded",
      referrerUserId: "referrer-1",
      reward: REFERRAL_REWARD_SPARKS,
    });
    expect(referralMocks.rpc).toHaveBeenCalledWith("register_referral", {
      p_sender: "referrer-1", p_receiver: "friend-2", p_code: fullCode, p_verified: true,
    });
  });

  test("reserves an unverified signup without reporting a payout", async () => {
    referralMocks.rpc.mockResolvedValueOnce({ data: "pending", error: null });
    const result = await applyReferral({
      userId: "friend-2", email: "friend@example.com",
      code: referralCodeFromEmail("inviter@example.com"), deferUntilVerified: true,
    });
    expect(result.status).toBe("pending");
    expect(referralMocks.rpc).toHaveBeenCalledWith("register_referral", expect.objectContaining({ p_verified: false }));
  });
});
