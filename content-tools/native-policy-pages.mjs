/**
 * Extracts the public legal/contact page text from the Next.js JSX sources into
 * `android-native/app/src/main/assets/policy/pages.json` so the Android app can
 * render the small pages (Contact, Privacy Policy, Terms of Service) natively
 * instead of opening the website (owner request 2026-12-08).
 *
 * Re-run after editing a legal page:  node content-tools/native-policy-pages.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(root, "android-native/app/src/main/assets/policy/pages.json");

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const stripTags = (s) =>
  decode(
    s
      // Nested JSX components must go FIRST. `legal/delete-account` puts one
      // inside an href (`mailto:<ConfidentialBlur>…</ConfidentialBlur>?subject=…`),
      // so stripping `<a [^>]*>` first stopped at the inner `>` and left the
      // raw attributes ("?subject=Account%20deletion%20request\">") in the text.
      .replace(/<ConfidentialBlur[^>]*>/g, "").replace(/<\/ConfidentialBlur>/g, "")
      .replace(/<LegalBlurGate[^>]*>/g, "")
      .replace(/<\/LegalBlurGate>/g, "")
      .replace(/<strong>/g, "").replace(/<\/strong>/g, "")
      .replace(/<em>/g, "").replace(/<\/em>/g, "")
      .replace(/<a\s[^>]*>/g, "").replace(/<\/a>/g, "")
      .replace(/<Link[^>]*>/g, "").replace(/<\/Link>/g, "")
      .replace(/<code>/g, "").replace(/<\/code>/g, "")
      .replace(/<[^>]+>/g, " "),
  );

/** Line-based JSX → sections extraction. */
function extract(file, { title, pageId, updated, intro }) {
  const raw = readFileSync(file, "utf8");
  // Normalise: put every tag on its own line so single-line JSX (the contact
  // page renders one long <Panel> line) parses with the same state machine.
  const returnAt = raw.indexOf("return");
  // Tables must be flattened BEFORE the tag normalisation below, because that
  // step puts every tag on its own line — after it, a cell (`<td><code>x</code></td>`)
  // no longer sits on one line and the name column was silently lost.
  const withTables = raw
    .slice(returnAt === -1 ? 0 : returnAt)
    .replace(/<table[\s\S]*?<\/table>/g, (table) =>
      [...table.matchAll(/<tr[\s\S]*?<\/tr>/g)]
        .map((row) =>
          [...row[0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)]
            .map((cell) => stripTags(cell[1]))
            .filter(Boolean)
            .join(" \u00b7 "),
        )
        .filter(Boolean)
        .map((line) => "<p>" + line + "</p>")
        .join("\n"),
    );
  const body = withTables.replace(/>\s*</g, ">\n<");
  const lines = body.split("\n");
  const sections = [];
  let current = { heading: null, paragraphs: [] };
  let buffer = "";
  let inParagraph = false;

  const flushParagraph = () => {
    const text = stripTags(buffer);
    if (text) current.paragraphs.push(text);
    buffer = "";
    inParagraph = false;
  };
  const pushSection = () => {
    flushParagraph();
    if (current.heading || current.paragraphs.length) sections.push(current);
    current = { heading: null, paragraphs: [] };
  };

  for (const lineRaw of lines) {
    const line = lineRaw.trim();
    // `<LegalBlurGate>` only hides policy text from signed-out visitors on the
    // website. The app is the authenticated product surface, so the inner text
    // is rendered instead of a redaction note — the owner asked for the public
    // policy text and contact email to be visible, and the note was the bug.
    if (line.includes("<LegalBlurGate")) continue;
    if (line.includes("</LegalBlurGate>")) continue;

    if (line.startsWith("<h2>") || line.startsWith("<h2 ")) {
      pushSection();
      current.heading = stripTags(line.replace(/<\/?h2[^>]*>/g, ""));
      continue;
    }
    if (line.startsWith("<h3>")) {
      flushParagraph();
      current.paragraphs.push("▸ " + stripTags(line.replace(/<\/?h3[^>]*>/g, "")));
      continue;
    }
    if (line.startsWith("<li>") || line.startsWith("<li ")) {
      flushParagraph();
      inParagraph = true;
      buffer = line.replace(/^<li[^>]*>/, "");
      continue;
    }
    if (line.startsWith("<p>") || line.startsWith("<p ")) {
      flushParagraph();
      inParagraph = true;
      buffer = line.replace(/^<p[^>]*>/, "");
      continue;
    }
    if (inParagraph) {
      if (line.includes("</p>") || line.includes("</li>")) {
        buffer += " " + line.replace(/<\/(p|li)>.*/, "");
        flushParagraph();
      } else if (line && !line.startsWith("</") && !line.startsWith("{")) {
        buffer += " " + line;
      } else if (!line) {
        // Blank line inside a paragraph: keep collecting (JSX soft-wraps).
      } else {
        flushParagraph();
      }
    }
  }
  pushSection();

  return {
    id: pageId,
    title,
    updated: updated ?? null,
    intro: intro ?? null,
    sections: sections.filter((s) => s.heading || s.paragraphs.length),
  };
}

/** Fail loudly on leftover JSX attributes rather than shipping mangled legal text. */
const assertClean = (page) => {
  const text = page.sections.flatMap((s) => s.paragraphs).join(" ");
  const bad = /\?subject=|href=|">|\{" "\}/.exec(text);
  if (bad) {
    throw new Error(
      `${page.id}: extracted text still contains markup (${bad[0]}) — fix stripTags before writing the asset.`,
    );
  }
};

const pages = [
  // The contact page renders its panels through mapped arrays (`{[...]}` JSX),
  // which a text extractor cannot resolve — transcribe it directly from source.
  {
    id: "contact",
    title: "Contact",
    updated: null,
    intro: "Tell us what happened and where. A specific report makes it easier to understand the issue and fix the right thing.",
    sections: [
      {
        heading: "The direct route",
        paragraphs: [
          "For account, access, corrections and enquiries, email ravikisan1814@gmail.com. Create your account and sign in to open your study home. The same address is used on the notice board.",
          "This page does not submit or store messages. There is no support form pretending to send a request, and no guaranteed response time.",
        ],
      },
      {
        heading: "Account or access",
        paragraphs: ["Include the account email you used, the section you cannot open, and a short description of the problem. Do not send a password, one-time code, or access token."],
      },
      {
        heading: "Content correction",
        paragraphs: ["Include the class, subject, chapter, exact page URL, and the sentence or calculation that needs review. Add a trusted reference and your suggested correction when possible."],
      },
      {
        heading: "Technical problem",
        paragraphs: ["Include your device, browser, the steps that reproduce the problem, and the visible error. A screenshot can help after you remove private information."],
      },
      {
        heading: "Partnership or content request",
        paragraphs: ["Explain your organisation or role, the intended audience, the topic, and what you are proposing. Do not assume that institutional access or a commercial arrangement is already available."],
      },
      {
        heading: "A useful message checklist",
        paragraphs: [
          "• A short subject: access request, correction, bug report, or enquiry.",
          "• The page URL and relevant class or topic.",
          "• What you expected and what actually happened.",
          "• Steps to reproduce, or the evidence behind a correction.",
          "• Only the personal details needed to resolve your request.",
          "Never send payment-card details, passwords, private student records, or session tokens. For privacy or purchase questions, read the corresponding policy in the footer first.",
        ],
      },
      {
        heading: "You might not need to wait",
        paragraphs: ["The Help Center covers accounts, disabled sections, the difference between AI and content sparks, and common loading problems."],
      },
    ],
  },
  extract(resolve(root, "frontend/app/legal/privacy/page.tsx"), {
    pageId: "privacy",
    title: "Privacy Policy",
    updated: "14 October 2026",
  }),
  extract(resolve(root, "frontend/app/legal/terms/page.tsx"), {
    pageId: "terms",
    title: "Terms of Service",
    updated: "14 October 2026",
  }),

  // ── Remaining legal pages (owner directive: stop opening the website in a
  // WebView for policy text). Same source of truth — edit the Next.js page,
  // re-run this script, rebuild the app.
  extract(resolve(root, "frontend/app/legal/cookies/page.tsx"), {
    pageId: "cookies",
    title: "Cookie & Session Policy",
    updated: "14 October 2026",
  }),
  extract(resolve(root, "frontend/app/legal/purchases/page.tsx"), {
    pageId: "purchases",
    title: "Purchase & Refund Policy",
    updated: "14 October 2026",
  }),
  extract(resolve(root, "frontend/app/legal/data-safety/page.tsx"), {
    pageId: "data-safety",
    title: "Data Safety",
    updated: "16 November 2026",
  }),
  extract(resolve(root, "frontend/app/legal/content-rating/page.tsx"), {
    pageId: "content-rating",
    title: "Content Rating",
    updated: "14 October 2026",
  }),
  extract(resolve(root, "frontend/app/legal/attribution/page.tsx"), {
    pageId: "attribution",
    title: "Attribution and content licences",
    updated: "7 November 2026",
  }),
  extract(resolve(root, "frontend/app/legal/takedown/page.tsx"), {
    pageId: "takedown",
    title: "Content takedown and rights requests",
    updated: "7 November 2026",
  }),
  extract(resolve(root, "frontend/app/legal/delete-account/page.tsx"), {
    pageId: "delete-account",
    title: "Account and data deletion",
    updated: "1 November 2026",
  }),
];

pages.forEach(assertClean);

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ pages }, null, 1));
for (const p of pages) {
  console.log(p.id, "→", p.sections.length, "sections,", p.sections.flatMap((s) => s.paragraphs).length, "paragraphs");
}
