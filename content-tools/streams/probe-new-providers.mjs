/**
 * Probe new NEB Class 11 resource providers for embeddable Google Drive PDFs.
 * Read-only: prints what each sitemap exposes and which Drive ids the sampled
 * pages embed. Nothing is written into the app from this script.
 *
 *   node content-tools/streams/probe-new-providers.mjs
 */
import https from "node:https";

function get(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { "user-agent": "RavikisanPlatformCatalogBot/1.0" } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          get(new URL(res.headers.location, url).toString()).then(resolve, reject);
          return;
        }
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => resolve({ code: res.statusCode, data }));
      })
      .on("error", reject);
  });
}

function extractLocs(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

function extractDriveIds(html) {
  const ids = new Set();
  for (const m of html.matchAll(/drive\.google\.com\/(?:file\/d\/|open\?id=)([a-zA-Z0-9_-]{20,})/g)) ids.add(m[1]);
  for (const m of html.matchAll(/docs\.google\.com\/(?:document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]{20,})/g)) ids.add(m[1]);
  return [...ids];
}

const CLASS11 = /class-?11|grade-?11|grade-?xi|class-xi|11th/i;

async function probeSite({ name, sitemapUrl, urlFilter, sampleFetch = 6 }) {
  console.log(`\n=== ${name} ===`);
  try {
    const { code, data } = await get(sitemapUrl);
    const locs = extractLocs(data);
    console.log("sitemap", code, "urls", locs.length);
    const filtered = locs.filter((u) => urlFilter(u));
    console.log("class-11 filtered", filtered.length);
    const sample = filtered.slice(0, sampleFetch);
    let withDrive = 0;
    for (const u of sample) {
      try {
        const page = await get(u);
        const ids = extractDriveIds(page.data);
        if (ids.length) withDrive += 1;
        console.log(` ${ids.length ? "DRIVE" : "-----"} ${ids.length} ${u}`);
      } catch (err) {
        console.log(" fetch failed", u, err.message);
      }
    }
    console.log(`sample with Drive ids: ${withDrive}/${sample.length}`);
  } catch (err) {
    console.log("probe failed:", err.message);
  }
}

await probeSite({
  name: "sajhanotes",
  sitemapUrl: "https://sajhanotes.com/sitemap.xml",
  urlFilter: (u) => CLASS11.test(u),
});

await probeSite({
  name: "nebeducation",
  sitemapUrl: "https://www.nebeducation.com/sitemap.xml",
  urlFilter: (u) => CLASS11.test(u),
});

await probeSite({
  name: "importantedunotes",
  sitemapUrl: "https://importantedunotes.com/sitemap.xml",
  urlFilter: (u) => CLASS11.test(u),
});
