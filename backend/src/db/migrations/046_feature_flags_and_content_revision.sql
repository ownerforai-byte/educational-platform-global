-- 046_feature_flags_and_content_revision.sql
-- Remote configuration (feature flags) + monotonic content revision tracking
-- so tier toggles, AI prompts, route gates, and delta content sync can flip
-- without shipping a new client release.

CREATE TABLE IF NOT EXISTS public.feature_flags (
  id text PRIMARY KEY,
  name text NOT NULL,
  enabled boolean NOT NULL DEFAULT false,
  description text NOT NULL DEFAULT '',
  tier_access text NOT NULL DEFAULT 'member'
    CHECK (tier_access IN ('visitor', 'member', 'plus', 'pro', 'owner')),
  version integer NOT NULL DEFAULT 1 CHECK (version >= 1),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS feature_flags_public_read ON public.feature_flags;
CREATE POLICY feature_flags_public_read
  ON public.feature_flags
  FOR SELECT
  USING (true);

-- Writes are strictly server-only (service_role bypasses RLS).
REVOKE INSERT, UPDATE, DELETE ON public.feature_flags FROM anon, authenticated;

CREATE TABLE IF NOT EXISTS public.content_revisions (
  id bigserial PRIMARY KEY,
  revision integer NOT NULL UNIQUE CHECK (revision >= 1),
  scope text NOT NULL DEFAULT 'syllabus',
  changed_paths jsonb NOT NULL DEFAULT '[]'::jsonb,
  manifest_etag text,
  summary text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_content_revisions_scope_rev
  ON public.content_revisions (scope, revision DESC);

ALTER TABLE public.content_revisions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS content_revisions_public_read ON public.content_revisions;
CREATE POLICY content_revisions_public_read
  ON public.content_revisions
  FOR SELECT
  USING (true);

REVOKE INSERT, UPDATE, DELETE ON public.content_revisions FROM anon, authenticated;
