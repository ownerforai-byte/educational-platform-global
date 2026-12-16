/**
 * Practical Lab engine types.
 *
 * Every NEB practical experiment on `/practical/<subject>/<experiment>` gets its
 * own interactive observation-and-calculation lab. The engine is generic
 * (`frontend/components/practical/practical-lab.tsx`); everything specific to a
 * given experiment — its observation table columns, its per-row derived values,
 * its formula, and the final result it computes — lives in the per-experiment
 * specs under `frontend/lib/practical-lab/specs/`.
 *
 * Two lab modes cover the full NEB practical set:
 *
 *  - `numeric`     — measurement / titration / graph practicals. The student
 *                    types readings, the lab derives intermediate columns,
 *                    computes means, fits a graph line and returns the final
 *                    result with a % error against the standard value.
 *  - `observation` — descriptive practicals (stained slides, tissue studies,
 *                    gas tests, radical analysis). The student records what was
 *                    seen against the standard expected observation.
 */

/** One row of raw, student-typed text values keyed by column key. */
export type LabRow = Record<string, string>;

/** An editable input column in the observation table. */
export type LabColumn = {
  key: string;
  label: string;
  unit?: string;
  /** Decimal places used for display of a computed value. */
  decimals?: number;
  /** Shown inside an empty input (e.g. "0.00"). */
  placeholder?: string;
  /** Input width class, defaults to a compact numeric cell. */
  wide?: boolean;
};

/** A read-only column computed from the raw values of the same row. */
export type DerivedColumn = {
  key: string;
  label: string;
  unit?: string;
  decimals?: number;
  /** Returns null when the row does not have enough data to compute. */
  compute: (row: LabRow, index: number) => number | null;
};

/** Everything the per-experiment `result()` receives. */
export type LabComputeContext = {
  /** Raw rows, in table order. */
  rows: LabRow[];
  /** Means of every numeric-ish column present (raw and derived), by key. */
  means: Record<string, number>;
  /** Linear-fit slope of `graph.yKey` against `graph.xKey` (null when no graph). */
  slope: number | null;
  /** Linear-fit intercept of the same pair. */
  intercept: number | null;
  /** Coefficient of determination of the fit. */
  r2: number | null;
  /** Number of valid rows used. */
  n: number;
};

export type LabResult = {
  /** What was determined, e.g. "Acceleration due to gravity, g". */
  label: string;
  value: number | null;
  unit: string;
  decimals?: number;
  /** One-line working shown under the value. */
  note?: string;
};

export type LabGraph = {
  xKey: string;
  yKey: string;
  xLabel: string;
  yLabel: string;
  /** Draw the least-squares line through the points (default true). */
  fit?: boolean;
  /** Draw the fit through the origin instead of a free intercept. */
  throughOrigin?: boolean;
};

/** Accepted-value band for the "% error vs standard value" verdict. */
export type LabExpected = {
  value: number;
  unit: string;
  /** Fraction of `value` still treated as a correct experiment (default 5%). */
  tolerancePct?: number;
};

export type NumericLabSpec = {
  mode: "numeric";
  /** Must equal the experiment's routed slug (verified by the coverage test). */
  slug: string;
  /** Short lab title, e.g. "Simple Pendulum — measurement of g". */
  title: string;
  /** What the student determines or verifies in one line. */
  goal: string;
  /** Apparatus used, shown as a chip. */
  instrument?: string;
  columns: LabColumn[];
  derived?: DerivedColumn[];
  /** Formula / principle strip shown above the table. */
  formula: string;
  /** Rows the table starts with (realistic NEB readings). */
  sample: LabRow[];
  result: (ctx: LabComputeContext) => LabResult;
  expected?: LabExpected;
  graph?: LabGraph;
  /** Lab-specific cautions for the interactive part. */
  tips?: string[];
};

export type ObservationLabSpec = {
  mode: "observation";
  slug: string;
  title: string;
  goal: string;
  instrument?: string;
  /** Text columns recorded by the student. */
  columns: LabColumn[];
  sample: LabRow[];
  /** Standard observations the record should match, keyed by column. */
  expected?: { key: string; label: string }[];
  /** Record sections to tick off before the write-up is complete. */
  prompts?: string[];
  tips?: string[];
};

export type PracticalLabSpec = NumericLabSpec | ObservationLabSpec;
