// Probe the Sybil hub: list models, then smoke-test the low-usage candidates.
// Reads the key from an env var (never printed).
const KEY = process.env.SYBIL_API_KEY || "";
const BASE = (process.env.SYBIL_BASE_URL || "https://api.hub.sybil.com/v1").replace(/\/$/, "");

async function call(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", ...(opts.headers || {}) },
  });
  const text = await res.text();
  return { status: res.status, text };
}

(async () => {
  const models = await call("/models");
  if (models.status !== 200) {
    console.log(`models HTTP ${models.status}: ${models.text.slice(0, 200)}`);
    return;
  }
  const list = JSON.parse(models.text).data || [];
  console.log(`models: ${list.length}`);
  for (const m of list) console.log(`  ${m.id}`);

  // Candidate names mentioned by the user, plus anything flash/free-looking.
  const wanted = list
    .map((m) => m.id)
    .filter((id) => /pickle|flint|oss|gpt-oss/i.test(id));
  console.log(`\ncandidates: ${wanted.join(", ") || "(none matched)"}`);
  for (const id of wanted.slice(0, 5)) {
    const r = await call("/chat/completions", {
      method: "POST",
      body: JSON.stringify({ model: id, messages: [{ role: "user", content: "Reply with exactly: OK" }], max_tokens: 400 }),
    });
    let content = "";
    try {
      content = JSON.parse(r.text).choices?.[0]?.message?.content ?? r.text.slice(0, 120);
    } catch {
      content = r.text.slice(0, 120);
    }
    console.log(`  ${id}: HTTP ${r.status} -> ${String(content).slice(0, 100)}`);
  }
})();