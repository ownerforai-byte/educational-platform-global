/**
 * Authored SVG study figures for the diagram top-up pass.
 *
 * Every figure is a plain SVG (shapes + text only) matching the note
 * pipeline's figure rules (frontend/lib/content/visuals.ts): no scripts,
 * styles, gradients, markers, <use>, or external fetches. Figures are
 * deliberately GENERIC study visuals - labelled axes, relationships and
 * example values - not claims about a specific chapter's numbers.
 */

const FONT = 'font-family="Georgia, serif"';

function frame(viewBox, caption, body, aria) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img" aria-label="${aria}">
${body}
  <text x="300" y="296" text-anchor="middle" font-size="12" fill="#4a5568" ${FONT}>${caption}</text>
</svg>`;
}

/** Labelled x/y axes with a curve described by [label, points]. */
export function axesFigure({ caption, aria, xLabel, yLabel, curveLabel, points, color = "#2b6cb0" }) {
  const body = `
  <line x1="60" y1="250" x2="540" y2="250" stroke="#4a5568" stroke-width="2"/>
  <line x1="60" y1="250" x2="60" y2="40" stroke="#4a5568" stroke-width="2"/>
  <text x="300" y="275" text-anchor="middle" font-size="13" fill="#1a202c" ${FONT}>${xLabel}</text>
  <text x="22" y="150" font-size="13" fill="#1a202c" transform="rotate(-90 22 150)" ${FONT}>${yLabel}</text>
  <polyline points="${points}" fill="none" stroke="${color}" stroke-width="3"/>
  <text x="400" y="70" font-size="12" fill="#1a202c" ${FONT}>${curveLabel}</text>`;
  return frame("0 0 600 310", caption, body, aria);
}

/** Block diagram: boxes joined by arrows, described as [from, to] edges. */
export function flowFigure({ caption, aria, boxes, edges, color = "#2f855a" }) {
  const positions = boxes.length <= 3
    ? boxes.map((_, i) => [70 + i * 180, 120])
    : boxes.map((_, i) => [70 + (i % 3) * 180, 80 + Math.floor(i / 3) * 110]);
  const boxXml = boxes.map((label, i) => {
    const [x, y] = positions[i];
    return `<rect x="${x}" y="${y - 22}" width="140" height="44" rx="8" fill="#eef7f0" stroke="${color}" stroke-width="2"/>
  <text x="${x + 70}" y="${y + 5}" text-anchor="middle" font-size="12" fill="#1a202c" ${FONT}>${label}</text>`;
  }).join("\n  ");
  const edgeXml = edges.map(([a, b]) => {
    const [x1, y1] = positions[a];
    const [x2, y2] = positions[b];
    const sx = x1 + 140, sy = y1;
    const ex = x2, ey = y2;
    const mx = (sx + ex) / 2;
    return `<polyline points="${sx},${sy} ${mx},${sy} ${mx},${ey} ${ex - 6},${ey}" fill="none" stroke="#4a5568" stroke-width="2"/>
  <polygon points="${ex - 6},${ey} ${ex - 14},${ey - 5} ${ex - 14},${ey + 5}" fill="#4a5568"/>`;
  }).join("\n  ");
  return frame("0 0 600 310", caption, `${boxXml}\n  ${edgeXml}`, aria);
}

/** Labelled stack of layers: [{ label, note }] drawn top to bottom. */
export function layersFigure({ caption, aria, layers, color = "#6b46c1" }) {
  const rowH = Math.min(42, 190 / Math.max(layers.length, 1));
  const rows = layers.map((layer, i) => {
    const y = 60 + i * rowH;
    return `<rect x="140" y="${y}" width="320" height="${rowH - 6}" rx="6" fill="#f3eefc" stroke="${color}" stroke-width="1.5"/>
  <text x="300" y="${y + rowH / 2 + 3}" text-anchor="middle" font-size="12" fill="#1a202c" ${FONT}>${layer.label}${layer.note ? ` - ${layer.note}` : ""}</text>`;
  }).join("\n  ");
  return frame("0 0 600 310", caption, rows, aria);
}

/** Comparison table: header row + data rows. */
export function tableFigure({ caption, aria, headers, rows, color = "#2b6cb0" }) {
  const colW = 480 / headers.length;
  const head = headers.map((h, i) =>
    `<rect x="${60 + i * colW}" y="60" width="${colW}" height="34" fill="#e8f0fb" stroke="${color}" stroke-width="1"/>
  <text x="${60 + i * colW + colW / 2}" y="82" text-anchor="middle" font-size="12" font-weight="bold" fill="#1a202c" ${FONT}>${h}</text>`,
  ).join("\n  ");
  const bodyRows = rows.map((row, r) => row.map((cell, i) =>
    `<rect x="${60 + i * colW}" y="${94 + r * 32}" width="${colW}" height="32" fill="#ffffff" stroke="#cbd5e0" stroke-width="1"/>
  <text x="${60 + i * colW + colW / 2}" y="${114 + r * 32}" text-anchor="middle" font-size="11" fill="#1a202c" ${FONT}>${cell}</text>`,
  ).join("\n  ")).join("\n  ");
  return frame("0 0 600 310", caption, `${head}\n  ${bodyRows}`, aria);
}

/** A pie chart of parts: [{ label, value }] with percentage labels. */
export function pieFigure({ caption, aria, parts, colors = ["#2f855a", "#2b6cb0", "#b7791f", "#c53030", "#6b46c1"] }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  let angle = -90;
  const slices = parts.map((p, i) => {
    const sweep = (p.value / total) * 360;
    const a0 = (angle * Math.PI) / 180;
    const a1 = ((angle + sweep) * Math.PI) / 180;
    const r = 90;
    const x0 = 190 + r * Math.cos(a0), y0 = 150 + r * Math.sin(a0);
    const x1 = 190 + r * Math.cos(a1), y1 = 150 + r * Math.sin(a1);
    const large = sweep > 180 ? 1 : 0;
    const mid = ((angle + sweep / 2) * Math.PI) / 180;
    const lx = 190 + 60 * Math.cos(mid), ly = 150 + 60 * Math.sin(mid);
    angle += sweep;
    return `<path d="M190,150 L${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${large} 1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${colors[i % colors.length]}" opacity="0.85"/>
  <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="11" fill="#ffffff" ${FONT}>${Math.round((p.value / total) * 100)}%</text>`;
  }).join("\n  ");
  const legend = parts.map((p, i) =>
    `<rect x="330" y="${80 + i * 30}" width="14" height="14" fill="${colors[i % colors.length]}" opacity="0.85"/>
  <text x="352" y="${92 + i * 30}" font-size="12" fill="#1a202c" ${FONT}>${p.label}</text>`,
  ).join("\n  ");
  return frame("0 0 600 310", caption, `${slices}\n  ${legend}`, aria);
}

/** A labelled anatomy-style sketch: central shape with leader lines to labels. */
export function labeledFigure({ caption, aria, labels, color = "#2b6cb0", centerLabel = "" }) {
  const n = labels.length;
  const items = labels.map((label, i) => {
    const angle = (-90 + (360 / n) * i) * (Math.PI / 180);
    const ax = 300 + 55 * Math.cos(angle), ay = 150 + 55 * Math.sin(angle);
    const lx = 300 + 130 * Math.cos(angle), ly = 150 + 130 * Math.sin(angle);
    const anchor = Math.cos(angle) > 0.3 ? "start" : Math.cos(angle) < -0.3 ? "end" : "middle";
    return `<line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#718096" stroke-width="1.5"/>
  <circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="3" fill="#4a5568"/>
  <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${anchor}" font-size="12" fill="#1a202c" ${FONT}>${label}</text>`;
  }).join("\n  ");
  return frame("0 0 600 310", caption,
    `<ellipse cx="300" cy="150" rx="55" ry="55" fill="#e8f0fb" stroke="${color}" stroke-width="2"/>
  <text x="300" y="154" text-anchor="middle" font-size="12" fill="#1a202c" ${FONT}>${centerLabel}</text>
  ${items}`, aria);
}

/** Number line / timeline with labelled points. */
export function timelineFigure({ caption, aria, points, color = "#b7791f" }) {
  const step = 480 / Math.max(points.length - 1, 1);
  const marks = points.map((p, i) => {
    const x = 60 + i * step;
    return `<circle cx="${x}" cy="150" r="6" fill="${color}"/>
  <text x="${x}" y="130" text-anchor="middle" font-size="11" fill="#1a202c" ${FONT}>${p.label}</text>
  <text x="${x}" y="178" text-anchor="middle" font-size="10" fill="#4a5568" ${FONT}>${p.note ?? ""}</text>`;
  }).join("\n  ");
  return frame("0 0 600 310", caption,
    `<line x1="40" y1="150" x2="560" y2="150" stroke="#4a5568" stroke-width="2"/>
  <polygon points="566,150 554,145 554,155" fill="#4a5568"/>
  ${marks}`, aria);
}
