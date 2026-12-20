/**
 * Interactive lab specs — Physics, NEB Class 11, part B.
 *
 * Spherometer curvature, Gravesand's parallelogram verification, Hooke's law
 * spring constant and the method of mixtures calorimetry. Slugs match
 * `experimentSlug()` from `@/lib/practical-syllabus`.
 */

import { num } from "../math";
import type { PracticalLabSpec } from "../types";

export const PHYSICS_CLASS11_LABS_B: PracticalLabSpec[] = [
  {
    mode: "numeric",
    slug: "coefficient-of-friction-angle-of-repose-and-spring-balance-method",
    title: "Coefficient of friction — angle of repose & spring balance",
    goal: "Determine μₛ by the angle of repose and by the spring-balance pull, then compare the two values.",
    instrument: "Wooden block with hook, hinged inclined board with protractor, spring balance, horizontal plank",
    columns: [
      { key: "method", label: "Method", placeholder: "spring balance", wide: true },
      { key: "w", label: "Weight W of block", unit: "g-wt", placeholder: "200" },
      { key: "f", label: "Pull F", unit: "g-wt", placeholder: "80" },
      { key: "theta", label: "Angle of repose θ", unit: "°", placeholder: "22" },
    ],
    derived: [
      {
        key: "mu_sb",
        label: "μₛ (spring balance) = F/W",
        decimals: 3,
        compute: (row) => {
          const w = num(row.w);
          const f = num(row.f);
          if (w === null || f === null || w === 0) return null;
          return f / w;
        },
      },
      {
        key: "mu_ar",
        label: "μₛ (angle of repose) = tanθ",
        decimals: 3,
        compute: (row) => {
          const theta = num(row.theta);
          return theta === null ? null : Math.tan((theta * Math.PI) / 180);
        },
      },
    ],
    formula: "Angle of repose: block slides when tanθ = μₛ.  Spring balance: μₛ = limiting friction F / normal reaction W.",
    sample: [
      { method: "spring balance", w: "200", f: "80", theta: "" },
      { method: "angle of repose", w: "200", f: "", theta: "22" },
    ],
    result: ({ means }) => {
      const sb = means.mu_sb ?? null;
      const ar = means.mu_ar ?? null;
      return {
        label: "Coefficient of static friction μₛ (mean of both methods)",
        value: sb !== null && ar !== null ? (sb + ar) / 2 : sb ?? ar,
        unit: "",
        decimals: 3,
        note: sb !== null && ar !== null
          ? `Spring balance: ${sb.toFixed(3)}; angle of repose: ${ar.toFixed(3)}; the two should agree within experimental error.`
          : "Fill one row per method to see both values.",
      };
    },
    expected: { value: 0.4, unit: "", tolerancePct: 20 },
    tips: [
      "Pull the spring balance horizontally and steadily — the reading at the instant the block starts to move is the limiting friction.",
      "Raise the inclined board slowly: jerking changes the angle at which slipping actually begins.",
    ],
  },

  {
    mode: "numeric",
    slug: "radius-of-curvature-of-a-convex-surface-using-a-spherometer",
    title: "Spherometer — radius of curvature of a convex surface",
    goal: "Find the least count, the zero error and the radius of curvature R of a convex lens surface.",
    instrument: "Spherometer, screw gauge rules, convex mirror/spherical surface",
    columns: [
      { key: "msr", label: "Main scale reading", unit: "mm", placeholder: "4" },
      { key: "csr", label: "Circular scale reading", placeholder: "32" },
      { key: "lc", label: "Least count (pitch / CSR divisions)", unit: "mm", placeholder: "0.005" },
      { key: "h", label: "Height h = mean difference", unit: "mm", placeholder: "1.16" },
      { key: "l", label: "Mean leg distance l", unit: "mm", placeholder: "40.0" },
    ],
    derived: [
      {
        key: "obs",
        label: "Observed reading",
        unit: "mm",
        decimals: 3,
        compute: (row) => {
          const msr = num(row.msr);
          const csr = num(row.csr);
          const lc = num(row.lc);
          if (msr === null || csr === null || lc === null) return null;
          return msr + csr * lc;
        },
      },
    ],
    formula: "R = (l² + 3h²) / (6h)  where l = mean distance between legs, h = sagitta (height of the curved surface above the plane of the legs)",
    sample: [
      { msr: "4", csr: "32", lc: "0.005", h: "1.16", l: "40.0" },
    ],
    result: (ctx) => {
      const h = ctx.means.h ?? null;
      const l = ctx.means.l ?? null;
      let value: number | null = null;
      if (h !== null && l !== null && h !== 0) {
        value = (l * l + 3 * h * h) / (6 * h);
      }
      return {
        label: "Radius of curvature R of the convex surface",
        value,
        unit: "mm",
        decimals: 1,
        note: value !== null
          ? `R = (l² + 3h²)/(6h) = (${l.toFixed(1)}² + 3×${h.toFixed(3)}²)/(6×${h.toFixed(3)})`
          : "Enter the leg distance l and the sagitta h.",
      };
    },
    expected: { value: 98, unit: "mm", tolerancePct: 15 },
    tips: [
      "Least count = screw pitch / number of circular-scale divisions (typically 0.5 mm / 100 = 0.005 mm).",
      "Apply the zero error with its sign before using the readings; take the leg distance l as the mean of the two diagonal leg separations.",
    ],
  },

  {
    mode: "numeric",
    slug: "verification-of-parallelogram-law-of-forces-gravesand-s-apparatus",
    title: "Parallelogram of forces — Gravesand's apparatus",
    goal: "Verify that two inclined forces combine according to the parallelogram law using a Gravesand board.",
    instrument: "Gravesand's apparatus, slotted weights, threads, spring balances, drawing board, rubber sheet",
    columns: [
      { key: "trial", label: "Trial", placeholder: "1" },
      { key: "f1", label: "Force P", unit: "N", placeholder: "1.96" },
      { key: "f2", label: "Force Q", unit: "N", placeholder: "2.45" },
      { key: "fx", label: "Resultant R (x-component)", unit: "N", placeholder: "3.00" },
      { key: "fy", label: "Resultant R (y-component)", unit: "N", placeholder: "4.00" },
    ],
    derived: [
      {
        key: "r",
        label: "|R| = √(Fx² + Fy²)",
        unit: "N",
        decimals: 2,
        compute: (row) => {
          const fx = num(row.fx);
          const fy = num(row.fy);
          if (fx === null || fy === null) return null;
          return Math.hypot(fx, fy);
        },
      },
    ],
    formula: "Parallelogram law: R² = P² + Q² + 2PQ·cosθ  — the diagonal of the parallelogram drawn to scale from P and Q must equal the equilibrating force within experimental error",
    sample: [
      { trial: "1", f1: "1.96", f2: "2.45", fx: "3.00", fy: "4.00" },
      { trial: "2", f1: "2.45", f2: "2.94", fx: "3.50", fy: "4.20" },
    ],
    result: ({ means }) => ({
      label: "Mean resultant |R| from components",
      value: means.r ?? null,
      unit: "N",
      decimals: 2,
      note: "The measured equilibrating force (the third weight) should match the diagonal drawn to scale — agreement within ~5% verifies the law.",
    }),
    expected: { value: 5.0, unit: "N", tolerancePct: 10 },
    tips: [
      "Keep the two strings horizontal and the knot near the centre of the board; friction at the pulleys is the largest error source.",
      "Draw the force triangle and parallelogram to the same scale (e.g. 1 cm = 1 N) before comparing lengths.",
    ],
  },

  {
    mode: "numeric",
    slug: "force-constant-of-a-helical-spring-hooke-s-law",
    title: "Hooke's law — spring constant k",
    goal: "Load a helical spring, plot F against extension and obtain k from the slope.",
    instrument: "Helical spring, retort stand, slotted weights (50 g each), metre scale, pointer",
    columns: [
      { key: "m", label: "Load m", unit: "g", placeholder: "100" },
      { key: "l", label: "Length l", unit: "cm", placeholder: "15.0" },
    ],
    derived: [
      {
        key: "f",
        label: "Force F = mg",
        unit: "N",
        decimals: 3,
        compute: (row) => {
          const m = num(row.m);
          return m === null ? null : (m / 1000) * 9.8;
        },
      },
    ],
    formula: "F = k·x  ⇒  k = slope of the F–x graph (N/m), x = extension from the natural length",
    sample: [
      { m: "100", l: "15.0" },
      { m: "200", l: "17.2" },
      { m: "300", l: "19.4" },
      { m: "400", l: "21.6" },
      { m: "500", l: "23.8" },
    ],
    graph: {
      xKey: "l",
      yKey: "f",
      xLabel: "Length l (cm)",
      yLabel: "Force F (N)",
      fit: true,
    },
    result: ({ slope }) => ({
      label: "Spring constant k",
      value: slope === null ? null : slope * 100,
      unit: "N/m",
      decimals: 2,
      note: slope !== null
        ? "k = slope of F vs l (cm) × 100 to convert cm to m; the intercept gives the natural length."
        : "Enter at least two loads to fit the line.",
    }),
    expected: { value: 22, unit: "N/m", tolerancePct: 20 },
    tips: [
      "Read the scale with the eye directly in line with the pointer to avoid parallax.",
      "Do not exceed the elastic limit — if the zero reading does not return after unloading, the spring is permanently stretched.",
    ],
  },

  {
    mode: "numeric",
    slug: "specific-heat-of-a-solid-by-the-method-of-mixtures-calorimeter",
    title: "Method of mixtures — specific heat of a solid",
    goal: "Find the specific heat capacity of a heated solid by mixing it with water in a calorimeter.",
    instrument: "Calorimeter, thermometer, hot plate, solid pellets (lead shot), water, clamp",
    columns: [
      { key: "ms", label: "Mass of solid mₛ", unit: "g", placeholder: "100" },
      { key: "mw", label: "Mass of water + calorimeter (water part) m_w", unit: "g", placeholder: "150" },
      { key: "ts", label: "Temperature of solid (steam)", unit: "°C", placeholder: "100.0" },
      { key: "tw", label: "Initial water temperature", unit: "°C", placeholder: "25.0" },
      { key: "tf", label: "Final mixture temperature", unit: "°C", placeholder: "30.5" },
      { key: "cw", label: "Specific heat capacity of water", unit: "cal/g°C", placeholder: "1.00" },
      { key: "cc", label: "Water equivalent of calorimeter", unit: "g", placeholder: "20" },
    ],
    derived: [
      {
        key: "dtw",
        label: "ΔT of water",
        unit: "°C",
        decimals: 1,
        compute: (row) => {
          const tw = num(row.tw);
          const tf = num(row.tf);
          return tw === null || tf === null ? null : tf - tw;
        },
      },
      {
        key: "dts",
        label: "ΔT of solid",
        unit: "°C",
        decimals: 1,
        compute: (row) => {
          const ts = num(row.ts);
          const tf = num(row.tf);
          return ts === null || tf === null ? null : ts - tf;
        },
      },
    ],
    formula: "Heat lost by solid = heat gained by water + calorimeter:  mₛ·cₛ·(tₛ − t_f) = (m_w + W)·c_w·(t_f − t_w)",
    sample: [
      { ms: "100", mw: "150", ts: "100.0", tw: "25.0", tf: "30.5", cw: "1.00", cc: "20" },
    ],
    result: (ctx) => {
      const ms = ctx.means.ms ?? null;
      const mw = ctx.means.mw ?? null;
      const ts = ctx.means.ts ?? null;
      const tw = ctx.means.tw ?? null;
      const tf = ctx.means.tf ?? null;
      const cw = ctx.means.cw ?? 1;
      const cc = ctx.means.cc ?? 0;
      if (ms === null || mw === null || ts === null || tw === null || tf === null) {
        return { label: "Specific heat of the solid cₛ", value: null, unit: "cal/g°C", decimals: 3, note: "Enter the mass and temperature readings." };
      }
      const gain = (mw + cc) * cw * (tf - tw);
      const lostPerDeg = ms * (ts - tf);
      return {
        label: "Specific heat of the solid cₛ",
        value: lostPerDeg !== 0 ? gain / lostPerDeg : null,
        unit: "cal/g°C",
        decimals: 3,
        note: `cₛ = (m_w + W)·c_w·(t_f − t_w) / [mₛ·(tₛ − t_f)] = ${gain.toFixed(1)} / ${lostPerDeg.toFixed(1)}`,
      };
    },
    expected: { value: 0.031, unit: "cal/g°C", tolerancePct: 25 },
    tips: [
      "Transfer the solid quickly from the hot water to the calorimeter — losses in transfer are the dominant error.",
      "Stir continuously and record the highest steady temperature; that is the true mixture temperature.",
    ],
  },
];