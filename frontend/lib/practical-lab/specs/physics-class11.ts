/**
 * Interactive lab specs — Physics, NEB Class 11.
 *
 * One entry per routed experiment. `slug` must match
 * `experimentSlug(experiment)` from `@/lib/practical-syllabus`; the coverage
 * check in `specs/index.ts` enforces that every experiment has a spec.
 */

import { num } from "../math";
import type { PracticalLabSpec } from "../types";

const PI2 = Math.PI * Math.PI;

export const PHYSICS_CLASS11_LABS: PracticalLabSpec[] = [
  {
    mode: "numeric",
    slug: "measurement-of-length-using-a-vernier-caliper-and-screw-gauge",
    title: "Vernier caliper & screw gauge — corrected readings",
    goal: "Record main-scale and vernier readings, correct for zero error and find the mean measured length.",
    instrument: "Vernier caliper, screw gauge, cylinder, sphere",
    columns: [
      { key: "obj", label: "Dimension", placeholder: "diameter", wide: true },
      { key: "lc", label: "Least count", unit: "cm", placeholder: "0.001" },
      { key: "msr", label: "Main scale", unit: "cm", placeholder: "2.4" },
      { key: "vsr", label: "Circular / vernier div.", placeholder: "6" },
      { key: "ze", label: "Zero error", unit: "cm", placeholder: "0.000" },
    ],
    derived: [
      {
        key: "obs",
        label: "Observed value",
        unit: "cm",
        decimals: 3,
        compute: (row) => {
          const lc = num(row.lc);
          const msr = num(row.msr);
          const vsr = num(row.vsr);
          if (lc === null || msr === null || vsr === null) return null;
          return msr + vsr * lc;
        },
      },
      {
        key: "corrected",
        label: "Corrected value",
        unit: "cm",
        decimals: 3,
        compute: (row) => {
          const lc = num(row.lc);
          const msr = num(row.msr);
          const vsr = num(row.vsr);
          if (lc === null || msr === null || vsr === null) return null;
          return msr + vsr * lc - (num(row.ze) ?? 0);
        },
      },
    ],
    formula: "Corrected reading = MSR + (VSD × LC) − zero error (LC of vernier = 0.001 cm, screw gauge = 0.0001 cm)",
    sample: [
      { obj: "Diameter (vernier)", lc: "0.001", msr: "2.4", vsr: "6", ze: "0.000" },
      { obj: "Diameter (vernier)", lc: "0.001", msr: "2.4", vsr: "5", ze: "0.000" },
      { obj: "Diameter (vernier)", lc: "0.001", msr: "2.4", vsr: "7", ze: "0.000" },
      { obj: "Thickness (screw gauge)", lc: "0.0001", msr: "0.52", vsr: "48", ze: "0.0002" },
      { obj: "Thickness (screw gauge)", lc: "0.0001", msr: "0.52", vsr: "46", ze: "0.0002" },
    ],
    result: ({ means }) => ({
      label: "Mean corrected length of the rod",
      value: means.corrected ?? null,
      unit: "cm",
      decimals: 3,
      note: "Average the corrected values of one dimension only — keep one instrument per set of trials.",
    }),
    tips: [
      "Subtract a positive zero error and add a negative zero error.",
      "Least count = 1 MSD − 1 VSD; never quote a reading with more decimals than the least count.",
    ],
  },

  {
    mode: "numeric",
    slug: "determination-of-g-using-a-simple-pendulum",
    title: "Simple pendulum — determination of g",
    goal: "Plot T² against L and obtain the acceleration due to gravity from the slope.",
    instrument: "Pendulum bob, thread, stop-watch, metre scale",
    columns: [
      { key: "L", label: "Length L", unit: "m", placeholder: "0.50" },
      { key: "t", label: "Time for 20 oscillations", unit: "s", placeholder: "28.3" },
    ],
    derived: [
      {
        key: "T",
        label: "Period T",
        unit: "s",
        decimals: 3,
        compute: (row) => {
          const t = num(row.t);
          return t === null ? null : t / 20;
        },
      },
      {
        key: "T2",
        label: "T²",
        unit: "s²",
        decimals: 3,
        compute: (row) => {
          const t = num(row.t);
          return t === null ? null : (t / 20) ** 2;
        },
      },
    ],
    formula: "T = 2π√(L/g)  ⇒  T² = (4π²/g)·L  ⇒  g = 4π² / slope",
    sample: [
      { L: "0.50", t: "28.3" },
      { L: "0.60", t: "31.1" },
      { L: "0.70", t: "33.6" },
      { L: "0.80", t: "35.9" },
      { L: "0.90", t: "38.1" },
      { L: "1.00", t: "40.2" },
    ],
    graph: {
      xKey: "L",
      yKey: "T2",
      xLabel: "Length L (m)",
      yLabel: "T² (s²)",
      throughOrigin: true,
    },
    result: ({ slope }) => ({
      label: "Acceleration due to gravity, g",
      value: slope ? (4 * PI2) / slope : null,
      unit: "m/s²",
      decimals: 2,
      note: slope
        ? `g = 4π² / slope = 4π² / ${slope.toFixed(3)} s²m⁻¹`
        : "Enter at least two length readings to fit the line.",
    }),
    expected: { value: 9.8, unit: "m/s²", tolerancePct: 3 },
    tips: [
      "Keep the amplitude below 4° — the simple-pendulum formula assumes a small swing.",
      "Time 20 oscillations and divide; timing a single swing gives a large reading error.",
    ],
  },

  {
    mode: "numeric",
    slug: "verification-of-the-principle-of-moments-scales-beam-balance",
    title: "Principle of moments — balance check",
    goal: "Show that the anticlockwise moment equals the clockwise moment for a balanced metre scale.",
    instrument: "Metre scale, wedge, slotted weights, thread",
    columns: [
      { key: "W1", label: "Left weight W₁", unit: "N", placeholder: "2.0" },
      { key: "l1", label: "Left arm l₁", unit: "cm", placeholder: "20.0" },
      { key: "W2", label: "Right weight W₂", unit: "N", placeholder: "4.0" },
      { key: "l2", label: "Right arm l₂", unit: "cm", placeholder: "10.0" },
    ],
    derived: [
      {
        key: "m1",
        label: "Moment W₁l₁",
        unit: "N·cm",
        decimals: 2,
        compute: (row) => {
          const w = num(row.W1);
          const l = num(row.l1);
          return w === null || l === null ? null : w * l;
        },
      },
      {
        key: "m2",
        label: "Moment W₂l₂",
        unit: "N·cm",
        decimals: 2,
        compute: (row) => {
          const w = num(row.W2);
          const l = num(row.l2);
          return w === null || l === null ? null : w * l;
        },
      },
    ],
    formula: "W₁ × l₁ = W₂ × l₂  ⇒  ratio = W₁l₁ / W₂l₂ = 1 for a balanced scale",
    sample: [
      { W1: "2.0", l1: "20.0", W2: "4.0", l2: "10.0" },
      { W1: "1.0", l1: "30.0", W2: "3.0", l2: "10.0" },
      { W1: "1.5", l1: "24.0", W2: "2.0", l2: "18.0" },
      { W1: "2.5", l1: "16.0", W2: "1.0", l2: "40.0" },
    ],
    graph: {
      xKey: "m2",
      yKey: "m1",
      xLabel: "Clockwise moment (N·cm)",
      yLabel: "Anticlockwise moment (N·cm)",
      throughOrigin: true,
    },
    result: ({ means }) => ({
      label: "Moment ratio (anticlockwise / clockwise)",
      value: means.m1 && means.m2 ? means.m1 / means.m2 : null,
      unit: "",
      decimals: 3,
      note: "A ratio of 1.000 within experimental error verifies the principle of moments.",
    }),
    expected: { value: 1, unit: "", tolerancePct: 3 },
    tips: [
      "The scale must balance freely at its centre of gravity before any weight is hung.",
      "Measure arm lengths from the pivot (centre) to the point of suspension.",
    ],
  },

  {
    mode: "numeric",
    slug: "determining-the-coefficient-of-linear-expansion-of-a-metal-rod-searle-s-method",
    title: "Searle's apparatus — coefficient of linear expansion",
    goal: "Measure the expansion of a metal rod for a known temperature rise and find α.",
    instrument: "Searle's apparatus, steam boiler, thermometer, screw gauge",
    columns: [
      { key: "L", label: "Original length L", unit: "cm", placeholder: "60.0" },
      { key: "t1", label: "Initial temperature θ₁", unit: "°C", placeholder: "30" },
      { key: "t2", label: "Final temperature θ₂", unit: "°C", placeholder: "98" },
      { key: "dl", label: "Expansion Δl", unit: "mm", placeholder: "0.35" },
    ],
    derived: [
      {
        key: "dTheta",
        label: "Δθ",
        unit: "°C",
        decimals: 1,
        compute: (row) => {
          const a = num(row.t1);
          const b = num(row.t2);
          return a === null || b === null ? null : b - a;
        },
      },
      {
        key: "alpha",
        label: "α",
        unit: "10⁻⁶ K⁻¹",
        decimals: 3,
        compute: (row) => {
          const L = num(row.L);
          const a = num(row.t1);
          const b = num(row.t2);
          const dl = num(row.dl);
          if (L === null || a === null || b === null || dl === null) return null;
          if (L === 0 || b === a) return null;
          // Δl (mm) = 10⁻³ m, L (cm) = 10⁻² m  ⇒  α = Δl / (10·L·Δθ)
          return (dl / (10 * L * (b - a))) * 1e6;
        },
      },
    ],
    formula: "α = Δl / (L · Δθ)   with Δl in m and L in m  ⇒  α = Δl(mm) / (10 · L(cm) · Δθ)",
    sample: [
      { L: "60.0", t1: "30", t2: "98", dl: "0.69" },
      { L: "60.0", t1: "28", t2: "97", dl: "0.71" },
      { L: "60.0", t1: "31", t2: "99", dl: "0.70" },
      { L: "60.0", t1: "29", t2: "98", dl: "0.68" },
    ],
    graph: {
      xKey: "dTheta",
      yKey: "dl",
      xLabel: "Temperature rise Δθ (°C)",
      yLabel: "Expansion Δl (mm)",
      throughOrigin: true,
    },
    result: ({ means }) => ({
      label: "Coefficient of linear expansion, α",
      value: means.alpha ?? null,
      unit: "×10⁻⁶ K⁻¹",
      decimals: 3,
      note: "Mean of the per-trial values; the graph slope gives the same α as slope / (10·L).",
    }),
    expected: { value: 17, unit: "×10⁻⁶ K⁻¹", tolerancePct: 12 },
    tips: [
      "Read the micrometer screw only after steam has flowed for several minutes — steady state matters.",
      "Record the room temperature before heating: the micrometer zero must be taken cold.",
    ],
  },

  {
    mode: "numeric",
    slug: "drawing-a-heating-curve-of-a-substance",
    title: "Heating curve — melting plateau",
    goal: "Plot temperature against time, identify the plateau and read the melting point.",
    instrument: "Beaker, ice, thermometer, burner, stop-watch",
    columns: [
      { key: "t", label: "Time", unit: "min", placeholder: "0" },
      { key: "theta", label: "Temperature", unit: "°C", placeholder: "-8" },
    ],
    formula: "During a change of state the supplied heat is latent, so θ stays constant — the plateau marks the melting point.",
    sample: [
      { t: "0", theta: "-8" },
      { t: "1", theta: "-5" },
      { t: "2", theta: "-2" },
      { t: "3", theta: "0" },
      { t: "4", theta: "0" },
      { t: "5", theta: "0" },
      { t: "6", theta: "0" },
      { t: "7", theta: "2" },
      { t: "8", theta: "5" },
      { t: "9", theta: "8" },
    ],
    graph: {
      xKey: "t",
      yKey: "theta",
      xLabel: "Time (min)",
      yLabel: "Temperature (°C)",
      fit: false,
    },
    result: ({ rows }) => {
      const values = rows
        .map((row) => num(row.theta))
        .filter((value): value is number => value !== null);
      if (!values.length) {
        return { label: "Melting point", value: null, unit: "°C", decimals: 1 };
      }
      const counts = new Map<number, number>();
      for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
      let plateau = values[0];
      let best = 0;
      for (const [value, count] of counts) {
        if (count > best) {
          best = count;
          plateau = value;
        }
      }
      return {
        label: "Melting point (plateau temperature)",
        value: best > 1 ? plateau : null,
        unit: "°C",
        decimals: 1,
        note:
          best > 1
            ? `${best} readings repeat at ${plateau} °C — that repeated temperature is the plateau.`
            : "No repeated temperature yet: the ice must stay at 0 °C while it melts.",
      };
    },
    expected: { value: 0, unit: "°C", tolerancePct: 5 },
    tips: [
      "Stir continuously so the whole beaker is at one temperature.",
      "The plateau appears only while ice remains in the beaker.",
    ],
  },

  {
    mode: "numeric",
    slug: "verification-of-ohm-s-law-v-i-graph-for-a-fixed-resistor",
    title: "Ohm's law — V against I",
    goal: "Plot V against I for a fixed resistor and show the gradient is constant.",
    instrument: "Battery eliminator, rheostat, ammeter, voltmeter",
    columns: [
      { key: "V", label: "Voltage V", unit: "V", placeholder: "2.0" },
      { key: "I", label: "Current I", unit: "mA", placeholder: "20.0" },
    ],
    derived: [
      {
        key: "I_A",
        label: "I",
        unit: "A",
        decimals: 4,
        compute: (row) => {
          const i = num(row.I);
          return i === null ? null : i / 1000;
        },
      },
      {
        key: "R",
        label: "R = V / I",
        unit: "Ω",
        decimals: 2,
        compute: (row) => {
          const v = num(row.V);
          const i = num(row.I);
          if (v === null || i === null || i === 0) return null;
          return v / (i / 1000);
        },
      },
    ],
    formula: "V = I R  ⇒  slope of the V–I line = R",
    sample: [
      { V: "2.0", I: "20.0" },
      { V: "4.0", I: "40.0" },
      { V: "6.0", I: "60.0" },
      { V: "8.0", I: "80.0" },
      { V: "10.0", I: "100.0" },
    ],
    graph: {
      xKey: "I_A",
      yKey: "V",
      xLabel: "Current I (A)",
      yLabel: "Voltage V (V)",
      throughOrigin: true,
    },
    result: ({ slope, means }) => ({
      label: "Resistance R from the gradient",
      value: slope ?? means.R ?? null,
      unit: "Ω",
      decimals: 2,
      note: "A straight line through the origin verifies Ohm's law at constant temperature.",
    }),
    expected: { value: 100, unit: "Ω", tolerancePct: 5 },
    tips: [
      "Let the resistor cool between readings — resistance rises as it heats.",
      "Read V and I at the same instant; the rheostat changes both together.",
    ],
  },

  {
    mode: "numeric",
    slug: "verification-of-kirchhoff-s-first-law-junction-law",
    title: "Kirchhoff's junction law — current balance",
    goal: "Show that the current entering a junction equals the current leaving it.",
    instrument: "Two cells, three ammeters, rheostat, connecting wires",
    columns: [
      { key: "I1", label: "Entering I₁", unit: "A", placeholder: "0.60" },
      { key: "I2", label: "Entering I₂", unit: "A", placeholder: "0.40" },
      { key: "I3", label: "Leaving I₃", unit: "A", placeholder: "1.00" },
    ],
    derived: [
      {
        key: "inTotal",
        label: "Σ I entering",
        unit: "A",
        decimals: 3,
        compute: (row) => {
          const a = num(row.I1) ?? 0;
          const b = num(row.I2) ?? 0;
          return num(row.I1) === null && num(row.I2) === null ? null : a + b;
        },
      },
      {
        key: "diff",
        label: "ΣIin − Iout",
        unit: "A",
        decimals: 3,
        compute: (row) => {
          const a = num(row.I1) ?? 0;
          const b = num(row.I2) ?? 0;
          const c = num(row.I3);
          if (c === null) return null;
          return a + b - c;
        },
      },
    ],
    formula: "Σ I(in) = Σ I(out)   i.e.  I₁ + I₂ − I₃ = 0 at the junction",
    sample: [
      { I1: "0.60", I2: "0.40", I3: "1.00" },
      { I1: "0.45", I2: "0.30", I3: "0.74" },
      { I1: "0.72", I2: "0.48", I3: "1.21" },
      { I1: "0.25", I2: "0.35", I3: "0.61" },
    ],
    graph: {
      xKey: "I3",
      yKey: "inTotal",
      xLabel: "Current leaving I₃ (A)",
      yLabel: "Current entering ΣI (A)",
      throughOrigin: true,
    },
    result: ({ means }) => ({
      label: "Ratio ΣI(in) / I(out)",
      value: means.inTotal && means.I3 ? means.inTotal / means.I3 : null,
      unit: "",
      decimals: 3,
      note: "A ratio of 1.000 confirms charge is not accumulating at the junction.",
    }),
    expected: { value: 1, unit: "", tolerancePct: 3 },
    tips: [
      "Use ammeters of the same range so their internal resistances stay comparable.",
      "Sign matters: reverse the ammeter terminals and the current becomes negative.",
    ],
  },
];
