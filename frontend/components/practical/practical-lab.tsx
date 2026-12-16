"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  FlaskConical,
  Info,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { key as scopedKey } from "@/lib/state/scoped-storage";
import { fmt, linearFit, mean, num, percentError } from "@/lib/practical-lab/math";
import type {
  LabColumn,
  LabRow,
  NumericLabSpec,
  ObservationLabSpec,
  PracticalLabSpec,
} from "@/lib/practical-lab/types";

/**
 * Per-experiment interactive practical lab.
 *
 * Rendered on the experiment's own routed page
 * (`/practical/[subjectSlug]/[experimentSlug]`) right under the NEB record
 * write-up, so each practical's working tool sits at its respective place in
 * the site. All experiment-specific data (columns, derived columns, formula,
 * final result) comes from `@/lib/practical-lab`; this file is the engine.
 */

const STORAGE_PREFIX = "neb-practical-lab:v1";

function scopedStoreKey(slug: string): string {
  return scopedKey(`${STORAGE_PREFIX}:${slug}`);
}

function readRows(slug: string): LabRow[] | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(scopedStoreKey(slug));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter(
      (row): row is LabRow => !!row && typeof row === "object" && !Array.isArray(row),
    );
  } catch {
    return null;
  }
}

function writeRows(slug: string, rows: LabRow[]): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(scopedStoreKey(slug), JSON.stringify(rows));
  } catch {
    /* storage full or blocked — the lab still works in memory */
  }
}

function freshRows(sample: LabRow[]): LabRow[] {
  return sample.map((row) => ({ ...row }));
}

export function PracticalLab({ spec }: { spec: PracticalLabSpec }) {
  return (
    <section id="lab" className="scroll-mt-24">
      <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-lg">
        <LabHeader spec={spec} />
        {spec.mode === "numeric" ? (
          <NumericLab spec={spec} />
        ) : (
          <ObservationLab spec={spec} />
        )}
      </div>
    </section>
  );
}

function LabHeader({ spec }: { spec: PracticalLabSpec }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 bg-gradient-to-r from-primary/10 via-card to-card px-4 py-3.5 sm:px-5">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md">
          <FlaskConical className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h2 className="flex flex-wrap items-center gap-2 text-sm font-bold text-foreground sm:text-base">
            <span className="truncate">{spec.title}</span>
            <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              Interactive lab
            </span>
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{spec.goal}</p>
        </div>
      </div>
      {spec.instrument && (
        <span className="shrink-0 rounded-lg border border-border/70 bg-muted/50 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
          {spec.instrument}
        </span>
      )}
    </div>
  );
}

/* ─────────────────────────── numeric labs ─────────────────────────── */

function NumericLab({ spec }: { spec: NumericLabSpec }) {
  const [rows, setRows] = useState<LabRow[]>(
    () => readRows(spec.slug) ?? freshRows(spec.sample),
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    writeRows(spec.slug, rows);
  }, [spec.slug, rows]);

  const table = useMemo(
    () =>
      rows.map((row, index) => {
        const derived: Record<string, number | null> = {};
        for (const column of spec.derived ?? []) {
          derived[column.key] = column.compute(row, index);
        }
        return { row, derived };
      }),
    [rows, spec.derived],
  );

  const valueAt = useCallback(
    (index: number, key: string): number | null => {
      const entry = table[index];
      if (!entry) return null;
      if (key in entry.derived) return entry.derived[key];
      return num(entry.row[key]);
    },
    [table],
  );

  const meanOf = useCallback(
    (key: string): number | null =>
      mean(
        table
          .map((_, index) => valueAt(index, key))
          .filter((value): value is number => value !== null),
      ),
    [table, valueAt],
  );

  const means = useMemo(() => {
    const out: Record<string, number> = {};
    const keys = [
      ...spec.columns.map((column) => column.key),
      ...(spec.derived ?? []).map((column) => column.key),
    ];
    for (const keyValue of keys) {
      const value = meanOf(keyValue);
      if (value !== null) out[keyValue] = value;
    }
    return out;
  }, [meanOf, spec.columns, spec.derived]);

  const graph = spec.graph;
  const points = useMemo(() => {
    if (!graph) return [];
    const out: { x: number; y: number }[] = [];
    for (let index = 0; index < table.length; index += 1) {
      const x = valueAt(index, graph.xKey);
      const y = valueAt(index, graph.yKey);
      if (x !== null && y !== null) out.push({ x, y });
    }
    return out;
  }, [graph, table, valueAt]);

  const fit = useMemo(() => {
    if (!graph || graph.fit === false || points.length < 2) return null;
    return linearFit(points, graph.throughOrigin);
  }, [graph, points]);

  const result = useMemo(
    () =>
      spec.result({
        rows,
        means,
        slope: fit?.slope ?? null,
        intercept: fit?.intercept ?? null,
        r2: fit?.r2 ?? null,
        n: table.length,
      }),
    [rows, means, fit, spec, table.length],
  );

  const errorPct = percentError(result.value, spec.expected?.value);
  const tolerance = spec.expected?.tolerancePct ?? 5;
  const withinTolerance = errorPct !== null && errorPct <= tolerance;

  const setCell = (index: number, columnKey: string, value: string) => {
    setRows((previous) =>
      previous.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [columnKey]: value } : row,
      ),
    );
  };

  const copyTable = () => {
    const head = [
      "Trial",
      ...spec.columns.map(withUnit),
      ...(spec.derived ?? []).map(withUnit),
    ];
    const body = table.map((entry, index) => [
      String(index + 1),
      ...spec.columns.map((column) => entry.row[column.key] ?? ""),
      ...(spec.derived ?? []).map((column) =>
        fmt(entry.derived[column.key], column.decimals ?? 3),
      ),
    ]);
    const text = [head, ...body].map((cells) => cells.join("\t")).join("\n");
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="space-y-5 p-4 sm:p-5">
      {/* Principle / formula strip */}
      <div className="rounded-xl border border-border/70 bg-muted/40 px-3.5 py-2.5">
        <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
          Working formula
        </p>
        <p className="mt-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-foreground sm:text-sm">
          {spec.formula}
        </p>
      </div>

      {/* Observation table */}
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Observation table
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={copyTable}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {copied ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copied ? "Copied" : "Copy table"}
            </button>
            <button
              type="button"
              onClick={() => setRows(freshRows(spec.sample))}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Sample data
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-border/70">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-muted/60 text-left">
                <th className="w-10 px-2 py-2 font-bold text-muted-foreground">#</th>
                {spec.columns.map((column) => (
                  <th key={column.key} className="px-2 py-2 font-bold text-foreground">
                    {column.label}
                    {column.unit && (
                      <span className="ml-1 font-normal text-muted-foreground">
                        ({column.unit})
                      </span>
                    )}
                  </th>
                ))}
                {(spec.derived ?? []).map((column) => (
                  <th
                    key={column.key}
                    className="px-2 py-2 font-bold text-emerald-700 dark:text-emerald-400"
                  >
                    {column.label}
                    {column.unit && (
                      <span className="ml-1 font-normal opacity-70">({column.unit})</span>
                    )}
                  </th>
                ))}
                <th className="w-8 px-1 py-2" />
              </tr>
            </thead>
            <tbody>
              {table.map((entry, index) => (
                <tr key={index} className="border-t border-border/60">
                  <td className="px-2 py-1.5 font-semibold text-muted-foreground">
                    {index + 1}
                  </td>
                  {spec.columns.map((column) => (
                    <td key={column.key} className="px-1.5 py-1">
                      <input
                        value={entry.row[column.key] ?? ""}
                        onChange={(event) => setCell(index, column.key, event.target.value)}
                        inputMode={column.wide ? "text" : "decimal"}
                        placeholder={column.placeholder ?? "—"}
                        aria-label={`${column.label} row ${index + 1}`}
                        className="w-full min-w-[68px] rounded-md border border-border/70 bg-background px-2 py-1 text-xs tabular-nums text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/40"
                      />
                    </td>
                  ))}
                  {(spec.derived ?? []).map((column) => (
                    <td
                      key={column.key}
                      className="px-2 py-1.5 font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400"
                    >
                      {fmt(entry.derived[column.key], column.decimals ?? 3)}
                    </td>
                  ))}
                  <td className="px-1 py-1">
                    <button
                      type="button"
                      onClick={() =>
                        setRows((previous) =>
                          previous.length > 1
                            ? previous.filter((_, rowIndex) => rowIndex !== index)
                            : previous,
                        )
                      }
                      aria-label={`Delete trial ${index + 1}`}
                      className="rounded-md p-1 text-muted-foreground/70 transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={() =>
            setRows((previous) => [...previous, blankRow(spec.columns, previous.length)])
          }
          className="mt-2 inline-flex items-center gap-1 rounded-lg border border-dashed border-border px-2.5 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
        >
          <Plus className="h-3.5 w-3.5" /> Add trial
        </button>
      </div>

      {/* Result + statistics */}
      <div className="grid gap-3 md:grid-cols-2">
        <div
          className={`rounded-xl border p-4 ${
            errorPct === null
              ? "border-border/70 bg-muted/30"
              : withinTolerance
                ? "border-emerald-500/30 bg-emerald-500/5"
                : "border-amber-500/40 bg-amber-500/5"
          }`}
        >
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
            Result — {result.label}
          </p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-black tabular-nums text-foreground">
              {fmt(result.value, result.decimals ?? 3)}
            </span>
            <span className="text-sm font-semibold text-muted-foreground">
              {result.unit}
            </span>
          </p>
          {result.note && (
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{result.note}</p>
          )}
          {spec.expected && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-border/60 pt-2 text-[11px]">
              <span className="font-semibold text-foreground">
                Standard: {spec.expected.value} {spec.expected.unit}
              </span>
              {errorPct !== null && (
                <span className="text-muted-foreground">
                  · error {errorPct.toFixed(2)}%
                </span>
              )}
              {errorPct !== null && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold ${
                    withinTolerance
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                      : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                  }`}
                >
                  {withinTolerance ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <AlertTriangle className="h-3 w-3" />
                  )}
                  {withinTolerance ? `within ${tolerance}%` : `outside ${tolerance}%`}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border/70 bg-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
            Means {fit ? "· graph fit" : ""}
          </p>
          <ul className="mt-1.5 space-y-1 text-[11px]">
            {(spec.derived ?? []).map((column) => (
              <li key={column.key} className="flex items-baseline justify-between gap-2">
                <span className="text-muted-foreground">Mean {column.label}</span>
                <span className="font-mono font-semibold tabular-nums text-foreground">
                  {fmt(means[column.key], column.decimals ?? 3)}
                  {column.unit ? ` ${column.unit}` : ""}
                </span>
              </li>
            ))}
            {fit && (
              <>
                <li className="flex items-baseline justify-between gap-2">
                  <span className="text-muted-foreground">Slope</span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    {fmt(fit.slope, 4)}
                  </span>
                </li>
                <li className="flex items-baseline justify-between gap-2">
                  <span className="text-muted-foreground">R²</span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    {fmt(fit.r2, 4)}
                  </span>
                </li>
              </>
            )}
            <li className="flex items-baseline justify-between gap-2">
              <span className="text-muted-foreground">Readings</span>
              <span className="font-mono font-semibold tabular-nums text-foreground">
                {table.length}
              </span>
            </li>
          </ul>
        </div>
      </div>

      {graph && points.length >= 2 && (
        <FitGraph
          points={points}
          fit={fit}
          xLabel={graph.xLabel}
          yLabel={graph.yLabel}
          throughOrigin={graph.throughOrigin}
        />
      )}

      <LabTips tips={spec.tips} />
    </div>
  );
}

function withUnit(column: LabColumn): string {
  return column.unit ? `${column.label} (${column.unit})` : column.label;
}

function blankRow(columns: LabColumn[], index: number): LabRow {
  const row: LabRow = {};
  for (const column of columns) row[column.key] = "";
  if ("trial" in row) row.trial = String(index + 1);
  return row;
}

function LabTips({ tips }: { tips?: string[] }) {
  if (!tips?.length) return null;
  return (
    <div className="rounded-xl border border-border/70 bg-muted/30 px-3.5 py-2.5">
      <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
        <Info className="h-3 w-3" /> Interactive lab notes
      </p>
      <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-muted-foreground">
        {tips.map((tip) => (
          <li key={tip} className="flex gap-1.5">
            <span className="text-primary">•</span>
            <span>{tip}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ─────────────────────────── graph ─────────────────────────── */

function FitGraph({
  points,
  fit,
  xLabel,
  yLabel,
  throughOrigin,
}: {
  points: { x: number; y: number }[];
  fit: { slope: number; intercept: number; r2: number } | null;
  xLabel: string;
  yLabel: string;
  throughOrigin?: boolean;
}) {
  const width = 420;
  const height = 260;
  const pad = { left: 56, right: 14, top: 14, bottom: 42 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const padRange = (min: number, max: number) => {
    if (min === max) return { min: min - 1, max: max + 1 };
    const span = max - min;
    return { min: min - span * 0.08, max: max + span * 0.08 };
  };

  const xRange = padRange(Math.min(0, ...xs), Math.max(...xs));
  const yRange = padRange(Math.min(0, ...ys), Math.max(...ys));
  const clipId = `clip-${xLabel.replace(/\W+/g, "")}-${yLabel.replace(/\W+/g, "")}`;

  const sx = (x: number) =>
    pad.left + ((x - xRange.min) / (xRange.max - xRange.min)) * innerW;
  const sy = (y: number) =>
    pad.top + innerH - ((y - yRange.min) / (yRange.max - yRange.min)) * innerH;

  const ticks = (min: number, max: number) =>
    Array.from({ length: 5 }, (_, index) => min + ((max - min) * index) / 4);

  const tickLabel = (value: number) =>
    Math.abs(value) >= 1000 || (Math.abs(value) < 0.01 && value !== 0)
      ? value.toExponential(1)
      : String(Number(value.toFixed(3)));

  const line = fit
    ? (() => {
        const x1 = throughOrigin ? 0 : xRange.min;
        const x2 = xRange.max;
        return {
          x1: sx(x1),
          y1: sy(fit.slope * x1 + fit.intercept),
          x2: sx(x2),
          y2: sy(fit.slope * x2 + fit.intercept),
        };
      })()
    : null;

  return (
    <div className="rounded-xl border border-border/70 bg-card p-3">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
          Graph — {yLabel} against {xLabel}
        </p>
        {fit && (
          <p className="font-mono text-[10px] text-muted-foreground">
            y = {fit.slope.toPrecision(4)}x
            {throughOrigin
              ? ""
              : ` ${fit.intercept >= 0 ? "+" : "−"} ${Math.abs(fit.intercept).toPrecision(3)}`}
          </p>
        )}
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Graph of ${yLabel} against ${xLabel}`}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={pad.left} y={pad.top} width={innerW} height={innerH} />
          </clipPath>
        </defs>

        {ticks(yRange.min, yRange.max).map((value) => (
          <g key={`y-${value}`}>
            <line
              x1={pad.left}
              x2={pad.left + innerW}
              y1={sy(value)}
              y2={sy(value)}
              stroke="currentColor"
              className="text-border"
              strokeDasharray="2 4"
              strokeWidth={0.7}
            />
            <text
              x={pad.left - 6}
              y={sy(value) + 3}
              textAnchor="end"
              className="fill-muted-foreground"
              fontSize={8}
            >
              {tickLabel(value)}
            </text>
          </g>
        ))}
        {ticks(xRange.min, xRange.max).map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={sx(value)}
              x2={sx(value)}
              y1={pad.top}
              y2={pad.top + innerH}
              stroke="currentColor"
              className="text-border"
              strokeDasharray="2 4"
              strokeWidth={0.7}
            />
            <text
              x={sx(value)}
              y={pad.top + innerH + 12}
              textAnchor="middle"
              className="fill-muted-foreground"
              fontSize={8}
            >
              {tickLabel(value)}
            </text>
          </g>
        ))}

        <line
          x1={pad.left}
          x2={pad.left + innerW}
          y1={pad.top + innerH}
          y2={pad.top + innerH}
          stroke="currentColor"
          className="text-foreground/60"
          strokeWidth={1}
        />
        <line
          x1={pad.left}
          x2={pad.left}
          y1={pad.top}
          y2={pad.top + innerH}
          stroke="currentColor"
          className="text-foreground/60"
          strokeWidth={1}
        />

        <g clipPath={`url(#${clipId})`}>
          {line && (
            <line
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke="currentColor"
              className="text-primary/70"
              strokeWidth={1.6}
            />
          )}
          {points.map((point, index) => (
            <circle
              key={index}
              cx={sx(point.x)}
              cy={sy(point.y)}
              r={3}
              className="fill-primary stroke-card"
              strokeWidth={1}
            />
          ))}
        </g>

        <text
          x={pad.left + innerW / 2}
          y={height - 8}
          textAnchor="middle"
          className="fill-foreground"
          fontSize={9}
          fontWeight={700}
        >
          {xLabel}
        </text>
        <text
          x={12}
          y={pad.top + innerH / 2}
          textAnchor="middle"
          transform={`rotate(-90 12 ${pad.top + innerH / 2})`}
          className="fill-foreground"
          fontSize={9}
          fontWeight={700}
        >
          {yLabel}
        </text>
      </svg>
    </div>
  );
}

/* ─────────────────────────── observation labs ─────────────────────────── */

function ObservationLab({ spec }: { spec: ObservationLabSpec }) {
  const [rows, setRows] = useState<LabRow[]>(
    () => readRows(spec.slug) ?? freshRows(spec.sample),
  );
  const [done, setDone] = useState<Record<number, boolean>>({});

  useEffect(() => {
    writeRows(spec.slug, rows);
  }, [spec.slug, rows]);

  const recorded = rows.filter((row) =>
    spec.columns.every((column) => (row[column.key] ?? "").trim().length > 0),
  ).length;
  const prompts = spec.prompts ?? [];
  const promptsDone = prompts.filter((_, index) => done[index]).length;

  const setCell = (index: number, columnKey: string, value: string) => {
    setRows((previous) =>
      previous.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [columnKey]: value } : row,
      ),
    );
  };

  return (
    <div className="space-y-5 p-4 sm:p-5">
      {spec.expected?.length ? (
        <div className="rounded-xl border border-border/70 bg-muted/40 px-3.5 py-2.5">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
            Standard observations to match
          </p>
          <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-muted-foreground">
            {spec.expected.map((item) => (
              <li key={item.key} className="flex gap-1.5">
                <span className="font-semibold text-foreground">{item.key}</span>
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Observation record
          </p>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
              {recorded}/{rows.length} rows recorded
            </span>
            <button
              type="button"
              onClick={() => setRows(freshRows(spec.sample))}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Sample
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-border/70">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-muted/60 text-left">
                <th className="w-10 px-2 py-2 font-bold text-muted-foreground">#</th>
                {spec.columns.map((column) => (
                  <th key={column.key} className="px-2 py-2 font-bold text-foreground">
                    {column.label}
                  </th>
                ))}
                <th className="w-8 px-1 py-2" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index} className="border-t border-border/60">
                  <td className="px-2 py-1.5 font-semibold text-muted-foreground">
                    {index + 1}
                  </td>
                  {spec.columns.map((column) => (
                    <td key={column.key} className="px-1.5 py-1">
                      <input
                        value={row[column.key] ?? ""}
                        onChange={(event) => setCell(index, column.key, event.target.value)}
                        placeholder={column.placeholder ?? "record…"}
                        aria-label={`${column.label} row ${index + 1}`}
                        className="w-full min-w-[110px] rounded-md border border-border/70 bg-background px-2 py-1 text-xs text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/40"
                      />
                    </td>
                  ))}
                  <td className="px-1 py-1">
                    <button
                      type="button"
                      onClick={() =>
                        setRows((previous) =>
                          previous.length > 1
                            ? previous.filter((_, rowIndex) => rowIndex !== index)
                            : previous,
                        )
                      }
                      aria-label={`Delete row ${index + 1}`}
                      className="rounded-md p-1 text-muted-foreground/70 transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={() =>
            setRows((previous) => [...previous, blankRow(spec.columns, previous.length)])
          }
          className="mt-2 inline-flex items-center gap-1 rounded-lg border border-dashed border-border px-2.5 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
        >
          <Plus className="h-3.5 w-3.5" /> Add row
        </button>
      </div>

      {prompts.length > 0 && (
        <div className="rounded-xl border border-border/70 bg-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
            Practical-file checklist · {promptsDone}/{prompts.length}
          </p>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {prompts.map((prompt, index) => (
              <li key={prompt}>
                <button
                  type="button"
                  onClick={() =>
                    setDone((previous) => ({ ...previous, [index]: !previous[index] }))
                  }
                  className="flex w-full items-start gap-2 rounded-lg px-1.5 py-1 text-left text-[11px] leading-relaxed transition-colors hover:bg-muted/60"
                >
                  <span
                    className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
                      done[index]
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-border bg-background"
                    }`}
                  >
                    {done[index] && <CheckCircle2 className="h-3 w-3" />}
                  </span>
                  <span
                    className={
                      done[index] ? "text-muted-foreground line-through" : "text-foreground"
                    }
                  >
                    {prompt}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <LabTips tips={spec.tips} />
    </div>
  );
}
