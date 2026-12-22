-- Architecture phase 5: pgvector RAG store for the curriculum corpus.
--
-- One row per retrievable chunk (a labelled section of a corpus record).
-- `content_hash` lets the build-time embeddings generator skip unchanged
-- chunks, so re-runs only pay for edited content. Server-only table: RLS is
-- enabled with NO client policies (service role bypasses RLS), matching
-- 042_schema_migrations_rls.sql.

create extension if not exists vector with schema extensions;

create table if not exists public.curriculum_embeddings (
  id            text primary key,              -- "<source path>#<section index>"
  source_id     text not null,                 -- CorpusEntry.id (repo-relative path)
  class_level   text not null,
  subject       text not null,
  unit          text not null,
  topic_slug    text not null default '',
  title         text not null,
  section_label text not null,
  content       text not null,
  content_hash  text not null,
  model         text not null,
  embedding     extensions.vector(1024) not null,
  updated_at    timestamptz not null default now()
);

create index if not exists curriculum_embeddings_source_idx
  on public.curriculum_embeddings (source_id);
create index if not exists curriculum_embeddings_scope_idx
  on public.curriculum_embeddings (class_level, subject);
create index if not exists curriculum_embeddings_hnsw_idx
  on public.curriculum_embeddings
  using hnsw (embedding extensions.vector_cosine_ops);

alter table public.curriculum_embeddings enable row level security;

-- Server-only: the backend service role is the only API consumer (PostgREST
-- answers 42501 without an explicit grant).
grant select, insert, update, delete on public.curriculum_embeddings to service_role;

-- Cosine-similarity search, optionally scoped to a class and/or subject.
create or replace function public.match_curriculum_chunks(
  query_embedding extensions.vector(1024),
  match_count     int default 8,
  filter_class    text default null,
  filter_subject  text default null,
  min_similarity  float default 0.2
) returns table (
  id text, source_id text, class_level text, subject text, unit text,
  topic_slug text, title text, section_label text, content text, similarity float
)
language sql stable security invoker set search_path = '' as $$
  select e.id, e.source_id, e.class_level, e.subject, e.unit,
         e.topic_slug, e.title, e.section_label, e.content,
         1 - (e.embedding operator(extensions.<=>) query_embedding) as similarity
  from public.curriculum_embeddings e
  where (filter_class is null or e.class_level = filter_class)
    and (filter_subject is null or e.subject = filter_subject)
    and 1 - (e.embedding operator(extensions.<=>) query_embedding) >= min_similarity
  order by e.embedding operator(extensions.<=>) query_embedding
  limit least(greatest(match_count, 1), 50);
$$;

revoke all on function public.match_curriculum_chunks from public, anon, authenticated;
grant execute on function public.match_curriculum_chunks to service_role;
