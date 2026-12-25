#!/usr/bin/env node
/**
 * Provider-agnostic AI adapter for the Verner orchestration system.
 *
 * One `chat()` entry point over three OpenAI-compatible providers
 * (SubQ, NVIDIA NIM, Z.AI GLM). Endpoints and keys come from the
 * environment (GitHub Actions secrets) or an AGENT_CONFIG json file —
 * never from source, never logged. Deterministic callers get no model
 * call at all; this module is only for tasks that need generation.
 *
 * Usage:
 *   import { chat, discoverModels } from "./provider-adapter.mjs";
 *   const text = await chat({ agent: "glm-free", messages: [...] });
 *
 * Env contract (same names the existing multi-agent workflow uses):
 *   SUBQ_BASE_URL  SUBQ_API_KEY  SUBQ_MODEL
 *   NVIDIA_BASE_URL NVIDIA_API_KEY NVIDIA_MODEL   (default https://integrate.api.nvidia.com/v1)
 *   ZAI_BASE_URL   ZAI_API_KEY   ZAI_MODEL        (default https://api.z.ai/api/paas/v4)
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const PROVIDERS = {
  subq: {
    defaultBase: "https://api.subq.ai/v1",
    baseUrlEnv: "SUBQ_BASE_URL",
    keyEnv: "SUBQ_API_KEY",
    // SubQ rejects any temperature other than 1.
    forceTemperature1: true,
  },
  nvidia: {
    defaultBase: "https://integrate.api.nvidia.com/v1",
    baseUrlEnv: "NVIDIA_BASE_URL",
    keyEnv: "NVIDIA_API_KEY",
  },
  zai: {
    defaultBase: "https://api.z.ai/api/paas/v4",
    baseUrlEnv: "ZAI_BASE_URL",
    keyEnv: "ZAI_API_KEY",
  },
  // Sybil hub: OpenAI-compatible gateway with 100+ open-weight models.
  // Same key style (Bearer), no forced temperature quirk observed.
  sybil: {
    defaultBase: "https://api.hub.sybil.com/v1",
    baseUrlEnv: "SYBIL_BASE_URL",
    keyEnv: "SYBIL_API_KEY",
  },
};

const RETRY_LIMIT = 2;
const DEFAULT_TIMEOUT_MS = 420_000;

function env(name) {
  return (process.env[name] || "").trim();
}

/** Resolve one agent's endpoint block from env (or AGENT_CONFIG json). */
export function endpointFor(agentId, configPath = process.env.AGENT_CONFIG || "") {
  const agents = JSON.parse(readFileSync(fileURLToPath(new URL("../config/agents.json", import.meta.url)), "utf8"));
  const agent = agents.agents[agentId];
  if (!agent) throw new Error(`unknown agent id: ${agentId}`);
  const provider = PROVIDERS[agent.provider];
  if (!provider) throw new Error(`unknown provider: ${agent.provider}`);

  let fileBlock = null;
  if (configPath) {
    try {
      const cfg = JSON.parse(readFileSync(configPath, "utf8"));
      // Reuse the existing pipeline's config layout where possible.
      if (agent.provider === "subq") fileBlock = cfg.architect || null;
      else if (agent.provider === "nvidia") fileBlock = (cfg.coders || [])[0] || null;
    } catch {
      fileBlock = null;
    }
  }

  const baseUrl = env(provider.baseUrlEnv) || fileBlock?.base_url || provider.defaultBase;
  const apiKey = env(provider.keyEnv) || fileBlock?.api_key || "";
  const model = env(agent.model_env) || fileBlock?.model || agent.model_fallback || "";
  if (!apiKey) throw new Error(`missing API key for agent ${agentId} (env ${provider.keyEnv})`);
  if (!model) throw new Error(`missing model for agent ${agentId} (env ${agent.model_env})`);
  return { provider: agent.provider, baseUrl, apiKey, model };
}

/** List the models an endpoint exposes (NVIDIA discovery uses this). */
export async function discoverModels(agentId) {
  const ep = endpointFor(agentId);
  const res = await fetch(`${ep.baseUrl.replace(/\/$/, "")}/models`, {
    headers: { Authorization: `Bearer ${ep.apiKey}` },
  });
  if (!res.ok) throw new Error(`models list HTTP ${res.status}`);
  const data = await res.json();
  return (data.data || []).map((m) => m.id);
}

/**
 * One chat-completions call with bounded retries.
 * Returns the assistant text; throws after RETRY_LIMIT+1 attempts.
 */
export async function chat({ agent, messages, temperature = 0.2, maxTokens = 4000, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  const ep = endpointFor(agent);
  const body = {
    model: ep.model,
    messages,
    temperature: PROVIDERS[ep.provider].forceTemperature1 ? 1 : temperature,
    max_tokens: maxTokens,
  };
  let lastError = "unknown";
  for (let attempt = 0; attempt <= RETRY_LIMIT; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 10_000 * attempt));
    try {
      const res = await fetch(`${ep.baseUrl.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${ep.apiKey}` },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
      const text = await res.text();
      if (!res.ok) {
        lastError = `HTTP ${res.status}: ${text.slice(0, 200)}`;
        continue;
      }
      const content = JSON.parse(text).choices?.[0]?.message?.content;
      if (content && content.trim()) return content.trim();
      lastError = "empty content";
    } catch (err) {
      lastError = err.message;
    }
  }
  throw new Error(`LLM request failed for ${agent} after ${RETRY_LIMIT + 1} attempts: ${lastError}`);
}

/**
 * Chat with automatic failover: try the requested agent, then every other
 * registered agent in order until one returns content. Bounded by
 * ORCH_MAX_ATTEMPTS (default: all agents). Returns { text, agent }.
 */
export async function chatWithFailover({ agent, messages, temperature = 0.2, maxTokens = 4000, timeoutMs, onFallback }) {
  const registry = JSON.parse(readFileSync(fileURLToPath(new URL("../config/agents.json", import.meta.url)), "utf8"));
  const order = [agent, ...Object.keys(registry.agents).filter((id) => id !== agent)];
  const cap = parseInt(process.env.ORCH_MAX_ATTEMPTS || String(order.length), 10);
  const errors = [];
  for (const id of order.slice(0, Math.max(1, cap))) {
    try {
      const text = await chat({ agent: id, messages, temperature, maxTokens, timeoutMs });
      if (id !== agent && onFallback) onFallback(id, errors.at(-1));
      return { text, agent: id };
    } catch (e) {
      errors.push(`${id}: ${e.message.slice(0, 160)}`);
    }
  }
  throw new Error(`all ${Math.min(cap, order.length)} agent(s) failed: ${errors.join(" | ")}`);
}