import { getAdminClient, type RepositoryError } from "./base.repository.js";

export interface ProfileSearchRow {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_path: string | null;
  plan: string | null;
  role: string | null;
  profile_visibility: string | null;
}

const SEARCH_COLUMNS = "id, full_name, username, avatar_path, plan, role, profile_visibility";

export async function searchProfileRows(query: string): Promise<{
  rows: ProfileSearchRow[];
  error: RepositoryError;
}> {
  const pattern = `%${query}%`;
  const db = getAdminClient();
  const [byUsername, byFullName] = await Promise.all([
    db.from("profiles").select(SEARCH_COLUMNS).ilike("username", pattern).limit(40),
    db.from("profiles").select(SEARCH_COLUMNS).ilike("full_name", pattern).limit(40),
  ]);
  const error = byUsername.error ?? byFullName.error;
  if (error) return { rows: [], error };
  const matches = new Map<string, ProfileSearchRow>();
  for (const row of [...(byUsername.data ?? []), ...(byFullName.data ?? [])] as unknown as ProfileSearchRow[]) {
    matches.set(row.id, row);
  }
  return { rows: [...matches.values()], error: null };
}
