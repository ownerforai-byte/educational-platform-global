-- 041_referrals.sql
--
-- Referral codes and reward ledger.
--
-- Every account gets exactly one referral code, derived deterministically from
-- its email address (the same email always produces the same code). Resolution
-- is by email hash, so no email address is ever stored on a public surface.
--
-- Reward: when a code is applied at signup and the code resolves to a real,
-- different account, BOTH the owner and the new account receive
-- REFERRAL_REWARD_SPARKS (500) content sparks.
--
-- Idempotency: `referrals.referred_user_id` is UNIQUE, so one account can be
-- credited to one referrer exactly once. The reward is claimed by inserting the
-- row before any balance moves; a duplicate insert aborts before a second grant.
--
-- Run once in the Supabase SQL editor (or via the Management API) when
-- provisioning; forward-only, not applied automatically by tests.

-- ── 1. The code itself, on the profile mirror ───────────────────────────────
alter table public.profiles
  add column if not exists referral_code text;

alter table public.profiles
  add column if not exists referred_by_user_id text;

create unique index if not exists profiles_referral_code_key
  on public.profiles (referral_code)
  where referral_code is not null;

-- ── 2. The referral ledger ─────────────────────────────────────────────────
create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_user_id text not null,
  referred_user_id text not null unique,
  code text not null,
  reward_sparks integer not null default 500,
  status text not null default 'REWARDED',
  created_at timestamptz not null default now()
);

create index if not exists referrals_referrer_idx
  on public.referrals (referrer_user_id);

-- ── 3. Service-role only ───────────────────────────────────────────────────
-- The ledger is read and written exclusively by the API (service role). No
-- anon/authenticated key may read another account's referral history.
alter table public.referrals enable row level security;
revoke all on public.referrals from anon, authenticated;