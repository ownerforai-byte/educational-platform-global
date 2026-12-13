import { apiFetch } from "@/lib/api-client";
import type { PageAgentRequest, PageAgentResponse } from "./types";

/**
 * One structured Page Agent call (`POST /api/ai/page-agent`, auth required).
 *
 * The backend runs three model lanes + live web search in parallel for the
 * active page and returns the merged briefing. Errors thrown by `apiFetch`
 * carry the HTTP `status` (401 = signed out, 402/403 = plan gate, 5xx =
 * provider trouble) so the overlay can branch exactly like Android:
 * login prompt on 401, streamed chat fallback on other failures.
 */
export async function fetchPageAgent(
  request: PageAgentRequest,
  signal?: AbortSignal,
): Promise<PageAgentResponse> {
  return apiFetch<PageAgentResponse>("/api/ai/page-agent", {
    method: "POST",
    body: JSON.stringify(request),
    signal,
  });
}

export function errorStatus(error: unknown): number | undefined {
  if (error && typeof error === "object" && "status" in error) {
    const status = (error as { status?: unknown }).status;
    return typeof status === "number" ? status : undefined;
  }
  return undefined;
}
