import { supabaseAdmin } from "./supabase.js";

export function readEmbeddingHashes(model: string, from: number, size: number) {
  return supabaseAdmin.from("curriculum_embeddings")
    .select("id, content_hash").eq("model", model).range(from, from + size - 1);
}

export function saveEmbeddings(rows: Record<string, unknown>[]) {
  return supabaseAdmin.from("curriculum_embeddings").upsert(rows);
}

export function matchCurriculumChunks(params: {
  query_embedding: string;
  match_count: number;
  filter_class: string | null;
  filter_subject: string | null;
}) {
  return supabaseAdmin.rpc("match_curriculum_chunks", params);
}
