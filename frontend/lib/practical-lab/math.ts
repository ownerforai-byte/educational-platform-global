/** Small numeric helpers shared by the practical lab engine and its specs. */

/** Parse a typed cell into a number, or null when it is blank / not numeric. */
export function num(value: string | undefined | null): number | null {
  if (value === undefined || value === null) return null;
  const cleaned = String(value).trim().replace(/[,\u00a0]/g, "");
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Read a numeric column out of a row. */
export function cell(row: Record<string, string>, key: string): number | null {
  return num(row[key]);
}

/** Arithmetic mean, or null for an empty list. */
export function mean(values: number[]): number | null {
  if (!values.length) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/** Sample standard deviation (n-1), or null with fewer than 2 values. */
export function stdev(values: number[]): number | null {
  if (values.length < 2) return null;
  const m = mean(values);
  if (m === null) return null;
  const variance =
    values.reduce((sum, v) => sum + (v - m) * (v - m), 0) / (values.length - 1);
  return Math.sqrt(variance);
}

export type LinearFit = { slope: number; intercept: number; r2: number };

/**
 * Least-squares line y = slope·x + intercept. With `throughOrigin` the line is
 * forced through (0,0) — required by several NEB graph practicals (Ohm's law,
 * sonometer, diffraction grating).
 */
export function linearFit(
  points: { x: number; y: number }[],
  throughOrigin = false,
): LinearFit | null {
  if (points.length < 2) return null;

  if (throughOrigin) {
    const sxy = points.reduce((s, p) => s + p.x * p.y, 0);
    const sxx = points.reduce((s, p) => s + p.x * p.x, 0);
    if (!sxx) return null;
    const slope = sxy / sxx;
    const yMean = mean(points.map((p) => p.y)) ?? 0;
    const ssTot = points.reduce((s, p) => s + (p.y - yMean) ** 2, 0);
    const ssRes = points.reduce((s, p) => s + (p.y - slope * p.x) ** 2, 0);
    return { slope, intercept: 0, r2: ssTot ? 1 - ssRes / ssTot : 1 };
  }

  // Two identical x values cannot define a line.
  const xMean = mean(points.map((p) => p.x)) ?? 0;
  const yMean = mean(points.map((p) => p.y)) ?? 0;
  const sxx = points.reduce((s, p) => s + (p.x - xMean) ** 2, 0);
  if (!sxx) return null;
  const sxy = points.reduce((s, p) => s + (p.x - xMean) * (p.y - yMean), 0);
  const slope = sxy / sxx;
  const intercept = yMean - slope * xMean;

  const ssTot = points.reduce((s, p) => s + (p.y - yMean) ** 2, 0);
  const ssRes = points.reduce((s, p) => s + (p.y - (slope * p.x + intercept)) ** 2, 0);
  return { slope, intercept, r2: ssTot ? 1 - ssRes / ssTot : 1 };
}

/** Percent difference of `value` from `expected`, or null when undefined. */
export function percentError(value: number | null, expected?: number): number | null {
  if (value === null || expected === undefined || expected === 0) return null;
  return Math.abs((value - expected) / expected) * 100;
}

/** Format a number with fixed decimals, or an em dash when null. */
export function fmt(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return value.toFixed(decimals);
}
