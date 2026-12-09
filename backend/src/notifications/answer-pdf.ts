import PDFDocument from "pdfkit";

/**
 * Solved-answer PDF for the 15-minute digest.
 *
 * The email HTML is the primary document (KaTeX + diagrams). This PDF is the
 * portable copy attached to it: answers first, each followed by its diagram
 * images, with math written as readable text (KaTeX's accessibility renderer)
 * because PDFKit cannot typeset KaTeX. Small by design: text plus the
 * diagram images only.
 */

const PAGE_MARGIN = 48;
const TITLE_SIZE = 18;
const HEADING_SIZE = 13;
const BODY_SIZE = 10;

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "[$1]")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/==([^=]+)==/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/<\/?[a-zA-Z][^>]*>/g, "");
}

/** `$…$`, `$$…$$`, `\(…\)`, `\[…\]` → a plain-text form of the math. */
async function plainMath(text: string): Promise<string> {
  const parts = text.split(/(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$[^$\n]+\$|\\\([\s\S]+?\\\))/g);
  const out: string[] = [];
  for (const part of parts) {
    if (!part) continue;
    const isMath =
      (part.startsWith("$$") && part.endsWith("$$")) ||
      (part.startsWith("\\[") && part.endsWith("\\]")) ||
      (part.startsWith("$") && part.endsWith("$")) ||
      (part.startsWith("\\(") && part.endsWith("\\)"));
    if (!isMath) {
      out.push(stripInlineMarkdown(part));
      continue;
    }
    const tex = part.replace(/^(\$\$|\$|\\\[|\\\()/, "").replace(/(\$\$|\$|\\\]|\\\))$/, "");
    try {
      const mod = (await import("katex/contrib/render-a11y-string")) as unknown as {
        default?: (tex: string) => string;
      };
      out.push(mod.default ? mod.default(tex) : tex);
    } catch {
      out.push(tex);
    }
  }
  return out.join("");
}

/** One image URL → bytes (best effort; the PDF simply omits a failed image). */
async function fetchImage(url: string): Promise<Buffer | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const bytes = Buffer.from(await res.arrayBuffer());
    return bytes.length > 0 ? bytes : null;
  } catch {
    return null;
  }
}

/**
 * Build the PDF for one digest set.
 * `markdown` is the full answer text (with image links); each question block
 * is printed first, then the diagram images that belong to it.
 */
export async function buildAnswerPdf(input: {
  title: string;
  subtitle: string;
  markdown: string;
}): Promise<Buffer> {
  const doc = new PDFDocument({ size: "A4", margin: PAGE_MARGIN });
  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  const finished = new Promise<void>((resolve) => doc.on("end", () => resolve()));

  doc.font("Helvetica-Bold").fontSize(TITLE_SIZE).fillColor("#111827").text(input.title);
  doc.moveDown(0.3);
  doc.font("Helvetica").fontSize(9).fillColor("#6b7280").text(input.subtitle);
  doc.moveDown(0.8);
  doc.moveTo(PAGE_MARGIN, doc.y).lineTo(595 - PAGE_MARGIN, doc.y).strokeColor("#d1d5db").stroke();
  doc.moveDown(0.8);

  // Image links are collected per block and drawn right after it.
  const blocks = input.markdown.split(/\n{2,}/);
  for (const raw of blocks) {
    const block = raw.trim();
    if (!block) continue;

    const images = [...block.matchAll(/!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/g)].map((match) => match[1]);
    const withoutImages = block.replace(/!\[[^\]]*\]\([^)]+\)/g, "").trim();

    if (withoutImages) {
      if (/^#{1,4}\s/.test(withoutImages)) {
        doc.moveDown(0.4);
        doc.font("Helvetica-Bold").fontSize(HEADING_SIZE).fillColor("#1e3a8a")
          .text(await plainMath(withoutImages.replace(/^#{1,4}\s+/, "")));
        doc.moveDown(0.3);
      } else if (/^\|.*\|$/m.test(withoutImages)) {
        // Tables stay readable as aligned text rows.
        doc.font("Courier").fontSize(8.5).fillColor("#111827")
          .text(withoutImages.split("\n").filter((line) => !/^\s*\|?\s*:?-{2,}/.test(line)).join("\n"));
        doc.moveDown(0.4);
      } else {
        doc.font("Helvetica").fontSize(BODY_SIZE).fillColor("#111827")
          .text(await plainMath(withoutImages), { lineGap: 2 });
        doc.moveDown(0.4);
      }
    }

    for (const url of images) {
      const image = await fetchImage(url);
      if (!image) continue;
      try {
        if (doc.y > 640) doc.addPage();
        doc.image(image, PAGE_MARGIN, doc.y, { fit: [499, 260] });
        doc.moveDown(0.5);
      } catch {
        // Unsupported image format: skip it, never fail the document.
      }
    }

    if (doc.y > 760) doc.addPage();
  }

  doc.end();
  await finished;
  return Buffer.concat(chunks);
}
