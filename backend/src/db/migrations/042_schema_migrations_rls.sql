-- The migration ledger was the only public table without Row Level Security.
-- It holds only filenames and timestamps, but every table must fail closed for
-- the anon key: no client policy is created, so only the service role (which
-- bypasses RLS) and direct DB access can read or write it.
alter table public.schema_migrations enable row level security;
