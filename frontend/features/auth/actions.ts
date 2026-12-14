import { loginSchema, signupSchema } from "./schema";
import { login as apiLogin, signup as apiSignup, logout as apiLogout } from "@/lib/api/auth";
import { FirebaseMfaRequiredError } from "@/lib/firebase/client-auth";
import type { SessionUser } from "./types";
import {
  AUTH_INVALID_CREDENTIALS,
  AUTH_TRY_AGAIN,
  authFailureMessage,
} from "./public-messages";

export type AuthActionResult =
  | {
      ok: true;
      user?: SessionUser | null;
      message?: string;
      code?: string;
      /** Present when a referral code was supplied and the server answered. */
      referral?: { applied: boolean; reward: number; status: string };
    }
  | {
      ok: false;
      error: string;
      code?: string;
    };

export async function loginAction(input: unknown): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: AUTH_INVALID_CREDENTIALS };
  }

  try {
    const res = await apiLogin(parsed.data);
    return { ok: true, user: res.user ?? null };
  } catch (err) {
    if (err instanceof FirebaseMfaRequiredError) throw err;
    const e = err as Error & { code?: string };
    return {
      ok: false,
      error: authFailureMessage(err, "login"),
      code: e.code,
    };
  }
}

export async function signupAction(input: unknown): Promise<AuthActionResult> {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: AUTH_TRY_AGAIN }; // weak client validation only
  }

  try {
    const res = await apiSignup(parsed.data);
    return {
      ok: true,
      user: res.user ?? null,
      message: res.message,
      code: res.code,
      referral: res.referral,
    };
  } catch (err) {
    const e = err as Error & { code?: string };
    return {
      ok: false,
      error: authFailureMessage(err, "signup"),
      code: e.code,
    };
  }
}

export async function logoutAction(): Promise<AuthActionResult> {
  try {
    await apiLogout();
    return { ok: true, user: null };
  } catch {
    return { ok: false, error: AUTH_TRY_AGAIN };
  }
}
