import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const signupSchema = z.object({
  fullName: z.string().trim().min(2, "Name must be at least 2 characters").max(80).optional(),
  username: z
    .string()
    .trim()
    .transform((v) => v.replace(/^@+/, "").toLowerCase().replace(/[^a-z0-9._]/g, ""))
    .refine((v) => v.length === 0 || (v.length >= 2 && v.length <= 40), {
      message: "Username must be 2–40 characters (letters, numbers, . or _)",
    })
    .transform((v) => (v.length === 0 ? undefined : v))
    .optional(),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
  /** Optional referral code or invite link. Unknown codes credit nothing. */
  referralCode: z.string().trim().max(2048).optional(),
});
