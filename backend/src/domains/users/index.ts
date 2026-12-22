/**
 * User & Subscription Manager — auth sync, profile, tier access requests,
 * credits/sparks ledger, referrals, account-backed user state.
 */
export { default as authRouter } from "../../api/auth/index.js";
export { default as userRouter } from "../../api/user/index.js";
export { default as accessRequestsRouter } from "../../api/access-requests.js";
export { default as userStateRouter } from "../../api/user/state.controller.js";
export * as creditService from "../../services/credit.service.js";
export * as referralService from "../../services/referral.service.js";
