-- 040_profiles_email_column.sql
--
-- The auth service writes `email` into the Supabase profiles mirror
-- (user.repository.ts FIRESTORE_AUTH_KEYS), but the deployed table never had
-- the column, so every signup logged
--   "Could not find the 'email' column of 'profiles' in the schema cache"
-- This completes the mirror. The backend already tolerates the drift, but the
-- column keeps the mirror in sync with what the code writes.
--
-- Run once in the Supabase SQL editor (or via the Management API) when
-- provisioning; forward-only, not applied automatically by tests.

alter table public.profiles
  add column if not exists email text;

-- Fill existing rows from the auth users table when it is readable.
update public.profiles p
set email = u.email
from auth.users u
where p.id = u.id::text
  and p.email is null;

create index if not exists profiles_email_idx on public.profiles (email);
