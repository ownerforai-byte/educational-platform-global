import {
  fetchGoogleDiagrams,
  hostOf,
  type GoogleDiagram,
} from "../ai/media/google-diagrams.js";

export type NatureScene = {
  title: string;
  body: string;
  category: string;
  /** Google image search phrase (Custom Search JSON API). */
  searchQuery: string;
  terms: string[];
  /** Real high-resolution photograph used when live search keys are absent. */
  fallbackImage: string;
};

/**
 * Curated real photographs (no cartoon SVGs) covering:
 * - Natural vegetation (Amazon rainforest, redwoods, bamboo, mangroves, alpine meadows, monsoon hills)
 * - Waterfalls (Iguazu Falls, Skógafoss, Seljalandsfoss)
 * - Iceland (fjords, glaciers, volcanic highlands, aurora borealis)
 * - Antarctica's life (emperor penguins, Adélie penguins, Antarctic sea ice)
 * - Plus Himalayas, Norwegian fjords, coral reefs, savanna, Patagonia
 */
export const NATURE_SCENES: ReadonlyArray<NatureScene> = [
  {
    title: "Amazon canopy",
    searchQuery: "Amazon rainforest canopy aerial river vegetation",
    terms: ["amazon", "rainforest", "jungle", "forest"],
    category: "biology",
    fallbackImage: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1200&q=80",
    body: "Layers in a forest mirror layers in biology — structure first, then function. Sketch one system today (leaf, heart, circuit).",
  },
  {
    title: "Iguazu Falls",
    searchQuery: "Iguazu Falls rainforest waterfall mist nature",
    terms: ["waterfall", "iguazu", "rainforest", "water"],
    category: "physics",
    fallbackImage: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80",
    body: "Potential energy turns into kinetic power at the lip of every fall — steady daily study converts effort into exam confidence.",
  },
  {
    title: "Emperor penguins in Antarctica",
    searchQuery: "emperor penguins Antarctica snow ice wildlife",
    terms: ["antarctica", "penguin", "wildlife", "ice"],
    category: "biology",
    fallbackImage: "https://images.unsplash.com/photo-1551986782-d0169b3f8fa7?auto=format&fit=crop&w=1200&q=80",
    body: "Penguins survive Antarctic blizzards by huddling and taking turns — study communities thrive the same way. Help a friend today.",
  },
  {
    title: "Skógafoss waterfall, Iceland",
    searchQuery: "Skogafoss waterfall Iceland green cliffs",
    terms: ["iceland", "waterfall", "skogafoss", "cliff"],
    category: "general",
    fallbackImage: "https://images.unsplash.com/photo-1476610182048-b716b8518aae?auto=format&fit=crop&w=1200&q=80",
    body: "Cold air sharpens focus — use a fresh morning block for maths or physics while the day is still quiet.",
  },
  {
    title: "Amazon tropical river",
    searchQuery: "Amazon river dense tropical forest vegetation aerial",
    terms: ["amazon", "river", "vegetation", "tropical"],
    category: "biology",
    fallbackImage: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
    body: "One river feeds thousands of species — one core concept connects a dozen exam questions. Master the root idea first.",
  },
  {
    title: "Antarctic sea ice life",
    searchQuery: "Antarctica glacier iceberg ocean wildlife penguins",
    terms: ["antarctica", "iceberg", "glacier", "polar"],
    category: "biology",
    fallbackImage: "https://images.unsplash.com/photo-1517783999520-f068d7431a60?auto=format&fit=crop&w=1200&q=80",
    body: "Even at the edge of the world, life adapts and persists — take one steady chapter at a time when the syllabus feels vast.",
  },
  {
    title: "Iceland fjord",
    searchQuery: "Iceland fjord glacier landscape mountains",
    terms: ["iceland", "fjord", "glacier", "arctic"],
    category: "general",
    fallbackImage: "https://images.unsplash.com/photo-1504829857797-ddff29c27927?auto=format&fit=crop&w=1200&q=80",
    body: "Steep ridges reward patient pacing. Pick one chapter for deep review instead of skimming the whole book.",
  },
  {
    title: "Himalayan peaks",
    searchQuery: "Himalaya mountain range snow peaks Nepal",
    terms: ["himalaya", "mountain", "snow", "nepal"],
    category: "nepali",
    fallbackImage: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
    body: "Exam week is a climb, not a sprint. Sleep, hydration, and one honest mock beat an all-night cram.",
  },
  {
    title: "Seljalandsfoss, Iceland",
    searchQuery: "Seljalandsfoss waterfall Iceland sunset green moss",
    terms: ["iceland", "waterfall", "moss", "nature"],
    category: "general",
    fallbackImage: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
    body: "Stepping behind a problem often reveals the cleanest path — rewrite tricky questions in your own words.",
  },
  {
    title: "Redwood forest grove",
    searchQuery: "redwood forest California tall trees sunlight",
    terms: ["redwood", "forest", "trees", "vegetation"],
    category: "biology",
    fallbackImage: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80",
    body: "Tall goals grow from deep roots: one past question, one diagram, one definition — repeated daily.",
  },
  {
    title: "Adélie penguin colony",
    searchQuery: "Adelie penguin colony Antarctica ice coast",
    terms: ["antarctica", "penguin", "colony", "ocean"],
    category: "biology",
    fallbackImage: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=80",
    body: "Phase changes and food webs meet at the poles — link today's biology lesson to real ecosystems.",
  },
  {
    title: "Northern lights over Iceland",
    searchQuery: "aurora borealis night sky Iceland reflection",
    terms: ["aurora", "iceland", "northern", "lights"],
    category: "physics",
    fallbackImage: "https://images.unsplash.com/photo-1483347756197-71ef80e95f73?auto=format&fit=crop&w=1200&q=80",
    body: "Charged particles paint the sky — a reminder that electromagnetism is not abstract. Draw one field line set.",
  },
  {
    title: "Monsoon valley vegetation",
    searchQuery: "monsoon valley mist Nepal hills green forest",
    terms: ["monsoon", "valley", "mist", "hills"],
    category: "nepali",
    fallbackImage: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
    body: "Rainy afternoons suit 25-minute revision sprints — one topic, then tea. Hydration matters in humidity.",
  },
  {
    title: "Bamboo forest",
    searchQuery: "bamboo forest Japan green path sunlight",
    terms: ["bamboo", "forest", "green", "vegetation"],
    category: "general",
    fallbackImage: "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=80",
    body: "Flexible stems survive wind — flexible study plans survive a busy week. Block time, then protect it.",
  },
  {
    title: "Iceland volcanic highlands",
    searchQuery: "Iceland moss highlands volcanic landscape green",
    terms: ["iceland", "moss", "highlands", "volcanic"],
    category: "general",
    fallbackImage: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
    body: "Fresh moss grows on bare lava first — curiosity starts the same way. Ask one honest question every day.",
  },
  {
    title: "Norwegian fjords",
    searchQuery: "Norway fjord mountains reflection water",
    terms: ["norway", "fjord", "mountain", "lake"],
    category: "general",
    fallbackImage: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80",
    body: "Still water reflects clearly — rewrite one definition in your own words to see if you truly understand.",
  },
  {
    title: "Coral reef life",
    searchQuery: "tropical coral reef underwater clear water marine life",
    terms: ["coral", "reef", "ocean", "marine"],
    category: "biology",
    fallbackImage: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
    body: "Ecosystems link every topic — trace one food chain or energy flow from your syllabus notes.",
  },
  {
    title: "Alpine wildflower meadow",
    searchQuery: "alpine meadow wildflowers mountains summer",
    terms: ["alpine", "meadow", "wildflower", "vegetation"],
    category: "biology",
    fallbackImage: "https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=1200&q=80",
    body: "Symmetry in petals echoes symmetry in molecules. A quick sketch locks memory better than passive rereading.",
  },
  {
    title: "Mangrove coast",
    searchQuery: "mangrove forest coastal roots water green",
    terms: ["mangrove", "coastal", "wetland", "vegetation"],
    category: "biology",
    fallbackImage: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=80",
    body: "Roots stabilize shorelines — your basics stabilize every advanced problem. Review fundamentals weekly.",
  },
  {
    title: "Terrace fields",
    searchQuery: "rice terrace Nepal green hills agriculture",
    terms: ["terrace", "rice", "nepal", "fields"],
    category: "nepali",
    fallbackImage: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
    body: "Terraces turn slopes into steps — turn your syllabus into weekly steps, not one scary cliff.",
  },
] as const;

const LEGACY_SVG_UPGRADES: Record<string, string> = {
  "/community/vibes/himalaya.svg":
    "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
  "/community/vibes/dawn.svg":
    "https://images.unsplash.com/photo-1483347756197-71ef80e95f73?auto=format&fit=crop&w=1200&q=80",
  "/community/vibes/wildflower.svg":
    "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1200&q=80",
  "/community/vibes/monsoon.svg":
    "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80",
  "/community/vibes/terrace.svg":
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
};

export function natureSceneForUtcDay(now = new Date()): NatureScene {
  const day = Math.floor(now.getTime() / 86_400_000);
  return NATURE_SCENES[Math.abs(day) % NATURE_SCENES.length]!;
}

export function formatNaturePostMarkdown(scene: NatureScene, image: GoogleDiagram | null): string {
  const src = image?.url ?? scene.fallbackImage;
  const alt = image?.title?.trim() || scene.title;
  const caption = image?.page
    ? `\n\n*Photo reference via ${hostOf(image.page)} — real nature photography.*`
    : "\n\n*Daily study pause — take a breath, then dive back into your next topic.*";
  return `![${alt}](${src} "${scene.title}")\n\n${scene.body}${caption}`;
}

/**
 * Upgrade already-stored historical bot posts that reference cartoon
 * `/community/vibes/*.svg` assets or the old `GOOGLE_CSE_API_KEY` caption
 * into real high-resolution nature photographs.
 */
export function upgradeLegacyScenicMarkdown(body: string, title?: string): string {
  let out = body.replace(
    /Study pause\s*[—-]\s*local scenic placeholder\s*\(add GOOGLE_CSE_API_KEY[^)]*\)\.?/gi,
    "Daily study pause — take a breath, then dive back into your next topic.",
  );
  const titleLower = (title ?? "").toLowerCase();
  const matchedScene = titleLower
    ? NATURE_SCENES.find((s) => titleLower.includes(s.title.toLowerCase()) || s.terms.some((t) => titleLower.includes(t)))
    : undefined;

  out = out.replace(
    /!\[([^\]]*)\]\((\/community\/vibes\/[a-z0-9_-]+\.svg)(\s+"[^"]*")?\)/gi,
    (_full, alt: string, svgPath: string, quoteTitle?: string) => {
      const realUrl = matchedScene?.fallbackImage ?? LEGACY_SVG_UPGRADES[svgPath.toLowerCase()] ?? NATURE_SCENES[0]!.fallbackImage;
      return `![${alt}](${realUrl}${quoteTitle ?? ""})`;
    },
  );
  return out;
}

/** Free, zero-key Wikimedia Commons fallback for real high-res nature photos. */
async function fetchWikimediaNaturePhoto(scene: NatureScene): Promise<GoogleDiagram | null> {
  try {
    const params = new URLSearchParams({
      action: "query",
      format: "json",
      generator: "search",
      gsrnamespace: "6",
      gsrlimit: "6",
      gsrsearch: `${scene.searchQuery} filetype:bitmap`,
      prop: "imageinfo",
      iiprop: "url|size|mime",
      iiurlwidth: "1200",
    });
    const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`, {
      headers: { "User-Agent": "VernerStudyPlatform/1.0 (https://harindrasah.com.np)" },
      signal: AbortSignal.timeout(6_000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{
              url?: string;
              thumburl?: string;
              descriptionurl?: string;
              width?: number;
              height?: number;
              mime?: string;
            }>;
          }
        >;
      };
    };
    const pages = Object.values(data.query?.pages ?? {});
    for (const page of pages) {
      const info = page.imageinfo?.[0];
      if (!info?.mime || !/^image\/(jpeg|webp|png)$/i.test(info.mime)) continue;
      if ((info.width ?? 0) < 800) continue;
      const url = info.thumburl || info.url;
      if (!url) continue;
      return {
        url,
        page: info.descriptionurl ?? "https://commons.wikimedia.org",
        title: (page.title ?? scene.title).replace(/^File:/i, "").replace(/\.\w+$/, ""),
        width: info.width ?? 1200,
        height: info.height ?? 800,
      };
    }
    return null;
  } catch {
    return null;
  }
}

/** One real nature photo per day: Google CSE → Wikimedia Commons → curated high-res photo. */
export async function fetchDailyNatureImage(scene: NatureScene): Promise<GoogleDiagram | null> {
  try {
    const images = await fetchGoogleDiagrams(
      `${scene.searchQuery} high resolution nature photography`,
      scene.terms,
      1,
      { requireRelevance: false },
    );
    if (images[0]) return images[0];
  } catch {
    /* Fall through to Wikimedia Commons. */
  }
  return fetchWikimediaNaturePhoto(scene);
}
