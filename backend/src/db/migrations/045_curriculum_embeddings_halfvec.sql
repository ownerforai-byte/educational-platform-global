-- Shrink curriculum_embeddings storage by ~50% (float32 vector -> float16 halfvec)
-- with zero re-embedding. Requires pgvector >= 0.7 (verified 0.8.2 on Supabase).
--
-- Note: VACUUM FULL cannot run inside a transaction block, so run these two
-- statements separately after this migration:
--   VACUUM FULL public.curriculum_embeddings;
--   ANALYZE public.curriculum_embeddings;

drop index if exists public.curriculum_embeddings_hnsw_idx;

alter table public.curriculum_embeddings
  alter column embedding type extensions.halfvec(1024)
  using embedding::extensions.halfvec(1024);

create index if not exists curriculum_embeddings_hnsw_idx
  on public.curriculum_embeddings
  using hnsw (embedding extensions.halfvec_cosine_ops)
  with (m = 16, ef_construction = 64);

-- Must drop before changing parameter type (vector -> halfvec).
drop function if exists public.match_curriculum_chunks(extensions.vector(1024), int, text, text, float);

create or replace function public.match_curriculum_chunks(
  query_embedding extensions.halfvec(1024),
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

revoke all on function public.match_curriculum_chunks(extensions.halfvec(1024), int, text, text, float) from public, anon, authenticated;
grant execute on function public.match_curriculum_chunks(extensions.halfvec(1024), int, text, text, float) to service_role;
