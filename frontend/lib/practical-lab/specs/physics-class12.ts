/**
 * Interactive lab specs — Physics, NEB Class 12.
 */

import { num } from "../math";
import type { PracticalLabSpec } from "../types";

const G = 9.8;
/** Density of steel (7.8 g/cm³) − glycerine (1.26 g/cm³), in kg/m³. */
const RHO_DIFF = 6540;
/** Horizontal component of Earth's field used by the magnetometer spec (T). */
const B_H = 3.0e-5;
/** μ₀/4π, in H/m. */
const MU0_4PI = 1e-7;

export const PHYSICS_CLASS12_LABS: PracticalLabSpec[] = [
  {
    mode: "numeric",
    slug: "determination-of-surface-tension-of-water-by-the-capillary-tube-method",
    title: "Capillary rise — surface tension of water",
    goal: "Measure the capillary rise in tubes of known bore and compute the surface tension of water.",
    instrument: "Capillary tubes, travelling microscope, beaker, water",
    columns: [
      { key: "h", label: "Capillary rise h", unit: "cm", placeholder: "3.00" },
      { key: "r", label: "Tube radius r", unit: "mm", placeholder: "0.50" },
    ],
    derived: [
      {
        key: "T",
        label: "Surface tension T",
        unit: "N/m",
        decimals: 4,
        compute: (row) => {
          const h = num(row.h);
          const r = num(row.r);
          if (h === null || r === null) return null;
          const hm = h / 100;
          const rm = r / 1000;
          return ((hm + rm / 3) * rm * 1000 * G) / 2;
        },
      },
    ],
    formula: "T = (h + r/3) · r · ρ · g / 2   with h and r in metres, ρ = 1000 kg/m³",
    sample: [
      { h: "3.00", r: "0.50" },
      { h: "2.94", r: "0.50" },
      { h: "3.06", r: "0.50" },
      { h: "1.55", r: "1.00" },
    ],
    result: ({ means }) => ({
      label: "Surface tension of water, T",
      value: means.T ?? null,
      unit: "N/m",
      decimals: 4,
      note: "The r/3 term is the meniscus correction — it matters most for wide tubes.",
    }),
    expected: { value: 0.0728, unit: "N/m", tolerancePct: 10 },
    tips: [
      "Read h with a travelling microscope at the bottom of the meniscus.",
      "A tube that has been handled carries grease and ruins the rise — use clean, dry tubes.",
    ],
  },

  {
    mode: "numeric",
    slug: "determination-of-the-coefficient-of-viscosity-of-a-liquid-by-stoke-s-method",
    title: "Stoke's method — coefficient of viscosity",
    goal: "Terminal velocity of steel balls in a liquid gives its coefficient of viscosity.",
    instrument: "Measuring cylinder, steel balls, screw gauge, stop-watch, glycerine",
    columns: [
      { key: "r", label: "Ball radius r", unit: "mm", placeholder: "2.0" },
      { key: "d", label: "Fall distance d", unit: "cm", placeholder: "20.0" },
      { key: "t", label: "Time of fall t", unit: "s", placeholder: "4.9" },
    ],
    derived: [
      {
        key: "v",
        label: "Terminal velocity v",
        unit: "m/s",
        decimals: 4,
        compute: (row) => {
          const d = num(row.d);
          const t = num(row.t);
          if (d === null || t === null || t === 0) return null;
          return d / 100 / t;
        },
      },
      {
        key: "eta",
        label: "η",
        unit: "Pa·s",
        decimals: 3,
        compute: (row) => {
          const r = num(row.r);
          const d = num(row.d);
          const t = num(row.t);
          if (r === null || d === null || t === null || t === 0) return null;
          const v = d / 100 / t;
          if (v === 0) return null;
          const rm = r / 1000;
          return (2 * rm * rm * RHO_DIFF * G) / (9 * v);
        },
      },
    ],
    formula: "η = 2 r² (ρ − σ) g / (9 v)   with v = d / t, ρ − σ = 6540 kg/m³",
    sample: [
      { r: "1.5", d: "20.0", t: "8.7" },
      { r: "2.0", d: "20.0", t: "4.9" },
      { r: "2.5", d: "20.0", t: "3.1" },
    ],
    result: ({ means }) => ({
      label: "Coefficient of viscosity, η",
      value: means.eta ?? null,
      unit: "Pa·s",
      decimals: 3,
      note: "The mean of the per-ball values; a single ball gives one η only.",
    }),
    expected: { value: 1.4, unit: "Pa·s", tolerancePct: 15 },
    tips: [
      "Time the ball between two marks below the surface — it must be falling at terminal speed already.",
      "Measure r with a screw gauge; η depends on r², so its error doubles.",
    ],
  },

  {
    mode: "numeric",
    slug: "determination-of-the-wavelength-of-he-ne-laser-light-using-a-plane-diffraction-grating",
    title: "Diffraction grating — He–Ne wavelength",
    goal: "Use the grating equation with the measured order positions to find the laser wavelength.",
    instrument: "He–Ne laser, plane diffraction grating, screen, metre scale",
    columns: [
      { key: "N", label: "Grating N", unit: "lines/cm", placeholder: "5000" },
      { key: "n", label: "Order n", placeholder: "1" },
      { key: "x", label: "Distance of spot x", unit: "cm", placeholder: "33.3" },
      { key: "D", label: "Grating–screen D", unit: "cm", placeholder: "100.0" },
    ],
    derived: [
      {
        key: "sinTheta",
        label: "sin θ",
        decimals: 4,
        compute: (row) => {
          const x = num(row.x);
          const D = num(row.D);
          if (x === null || D === null) return null;
          const hyp = Math.sqrt(x * x + D * D);
          return hyp === 0 ? null : x / hyp;
        },
      },
      {
        key: "lambda",
        label: "λ",
        unit: "nm",
        decimals: 1,
        compute: (row) => {
          const N = num(row.N);
          const n = num(row.n);
          const x = num(row.x);
          const D = num(row.D);
          if (N === null || !n || x === null || D === null || N === 0) return null;
          const d = 1 / (N * 100);
          const hyp = Math.sqrt(x * x + D * D);
          if (hyp === 0) return null;
          return (d * (x / hyp)) / n * 1e9;
        },
      },
    ],
    formula: "d sin θ = n λ  with d = 1/N (metres), sin θ = x / √(x² + D²)",
    sample: [
      { N: "5000", n: "1", x: "33.3", D: "100.0" },
      { N: "5000", n: "2", x: "81.6", D: "100.0" },
      { N: "5000", n: "1", x: "33.1", D: "100.0" },
      { N: "5000", n: "2", x: "81.9", D: "100.0" },
    ],
    graph: {
      xKey: "n",
      yKey: "x",
      xLabel: "Order n",
      yLabel: "Spot distance x (cm)",
      throughOrigin: true,
    },
    result: ({ means }) => ({
      label: "Wavelength of the He–Ne laser, λ",
      value: means.lambda ?? null,
      unit: "nm",
      decimals: 1,
      note: "Averaged over both orders and both sides of the central maximum.",
    }),
    expected: { value: 632.8, unit: "nm", tolerancePct: 5 },
    tips: [
      "Measure x on both sides of the central spot and average — that cancels misalignment.",
      "Never look into the laser beam; use a screen and mark the spots.",
    ],
  },

  {
    mode: "numeric",
    slug: "determination-of-the-velocity-of-sound-in-air-at-ntp-using-a-resonance-tube",
    title: "Resonance tube — velocity of sound in air",
    goal: "Two successive resonances fix λ and, with the fork frequency, the speed of sound.",
    instrument: "Resonance tube, tuning forks, rubber pad, thermometer",
    columns: [
      { key: "f", label: "Fork frequency f", unit: "Hz", placeholder: "512" },
      { key: "l1", label: "First resonance l₁", unit: "cm", placeholder: "16.0" },
      { key: "l2", label: "Second resonance l₂", unit: "cm", placeholder: "49.0" },
    ],
    derived: [
      {
        key: "lambda",
        label: "λ = 2(l₂ − l₁)",
        unit: "m",
        decimals: 4,
        compute: (row) => {
          const a = num(row.l1);
          const b = num(row.l2);
          return a === null || b === null ? null : (2 * (b - a)) / 100;
        },
      },
      {
        key: "v",
        label: "v = f λ",
        unit: "m/s",
        decimals: 1,
        compute: (row) => {
          const f = num(row.f);
          const a = num(row.l1);
          const b = num(row.l2);
          if (f === null || a === null || b === null) return null;
          return (f * 2 * (b - a)) / 100;
        },
      },
      {
        key: "invF",
        label: "1/f",
        unit: "10⁻³ s",
        decimals: 4,
        compute: (row) => {
          const f = num(row.f);
          return f ? (1 / f) * 1000 : null;
        },
      },
    ],
    formula: "λ = 2(l₂ − l₁),   v = f λ   ⇒  a graph of λ against 1/f has gradient v",
    sample: [
      { f: "426", l1: "19.3", l2: "58.7" },
      { f: "480", l1: "17.0", l2: "52.0" },
      { f: "512", l1: "16.0", l2: "49.0" },
      { f: "640", l1: "12.7", l2: "39.2" },
    ],
    graph: {
      xKey: "invF",
      yKey: "lambda",
      xLabel: "1/f (×10⁻³ s)",
      yLabel: "Wavelength λ (m)",
      throughOrigin: true,
    },
    result: ({ means, slope }) => ({
      label: "Velocity of sound in air, v",
      value: means.v ?? null,
      unit: "m/s",
      decimals: 1,
      note: slope
        ? `From the graph, v = slope × 10⁻³ = ${(slope * 1e-3).toFixed(1)} m/s`
        : "Mean of v = f λ over the forks used.",
    }),
    expected: { value: 332, unit: "m/s", tolerancePct: 5 },
    tips: [
      "Raise the tube slowly and record where the sound is loudest — the resonance is sharp.",
      "Note the room temperature: v rises by about 0.61 m/s per °C above 0 °C.",
    ],
  },

  {
    mode: "numeric",
    slug: "determination-of-the-frequency-of-a-c-mains-using-a-sonometer-stretched-wire",
    title: "Sonometer — frequency of the a.c. mains",
    goal: "Find the frequency of the supply from the vibrating length at resonance.",
    instrument: "Sonometer, electromagnet, step-down transformer, slotted weights",
    columns: [
      { key: "l", label: "Vibrating length l", unit: "cm", placeholder: "60.0" },
      { key: "T", label: "Tension T", unit: "N", placeholder: "9.0" },
      { key: "m", label: "Mass per length m", unit: "g/m", placeholder: "2.5" },
    ],
    derived: [
      {
        key: "invSqrtT",
        label: "1/√T",
        unit: "N^−½",
        decimals: 4,
        compute: (row) => {
          const T = num(row.T);
          return T && T > 0 ? 1 / Math.sqrt(T) : null;
        },
      },
      {
        key: "f",
        label: "Frequency f",
        unit: "Hz",
        decimals: 2,
        compute: (row) => {
          const l = num(row.l);
          const T = num(row.T);
          const m = num(row.m);
          if (l === null || T === null || m === null || l === 0 || m === 0) return null;
          return (1 / (2 * (l / 100))) * Math.sqrt(T / (m / 1000));
        },
      },
    ],
    formula: "f = (1/2l) √(T/m)   with l in m and m in kg/m",
    sample: [
      { l: "60.0", T: "9.0", m: "2.5" },
      { l: "54.0", T: "9.0", m: "2.5" },
      { l: "66.0", T: "9.0", m: "2.5" },
      { l: "60.0", T: "6.25", m: "2.5" },
    ],
    graph: {
      xKey: "invSqrtT",
      yKey: "f",
      xLabel: "1/√T (N^−½)",
      yLabel: "Frequency f (Hz)",
      fit: false,
    },
    result: ({ means }) => ({
      label: "Frequency of the a.c. mains",
      value: means.f ?? null,
      unit: "Hz",
      decimals: 2,
      note: "Nepal's mains frequency is 50 Hz — a value near 50 confirms the electromagnet vibrates at twice the a.c. frequency.",
    }),
    expected: { value: 50, unit: "Hz", tolerancePct: 5 },
    tips: [
      "The paper rider jumps off at resonance; adjust tension or length, never both at once.",
      "Include the weight of the pan when computing T.",
    ],
  },

  {
    mode: "numeric",
    slug: "use-of-a-potentiometer-comparison-of-e-m-f-s-of-two-cells",
    title: "Potentiometer — comparing two e.m.f.s",
    goal: "Compare the e.m.f.s of two cells from their balancing lengths.",
    instrument: "Potentiometer, two cells, galvanometer, jockey",
    columns: [
      { key: "l1", label: "Balancing length E₁", unit: "cm", placeholder: "60.0" },
      { key: "l2", label: "Balancing length E₂", unit: "cm", placeholder: "40.0" },
    ],
    derived: [
      {
        key: "ratio",
        label: "E₁/E₂",
        decimals: 4,
        compute: (row) => {
          const a = num(row.l1);
          const b = num(row.l2);
          if (a === null || b === null || b === 0) return null;
          return a / b;
        },
      },
    ],
    formula: "E₁ / E₂ = l₁ / l₂   (both lengths measured with the same potential gradient)",
    sample: [
      { l1: "60.2", l2: "40.1" },
      { l1: "59.8", l2: "39.9" },
      { l1: "60.1", l2: "40.0" },
      { l1: "60.0", l2: "40.2" },
    ],
    result: ({ means }) => ({
      label: "Ratio of the e.m.f.s, E₁/E₂",
      value: means.ratio ?? null,
      unit: "",
      decimals: 4,
      note: "Mean ratio from the trials; multiply by a known E₁ to get E₂.",
    }),
    expected: { value: 1.5, unit: "", tolerancePct: 3 },
    tips: [
      "Use a jockey and tap briefly — a dragged jockey changes the wire's resistance.",
      "Never let the jockey touch the wire while the circuit is closed for long.",
    ],
  },

  {
    mode: "numeric",
    slug: "use-of-a-potentiometer-determination-of-the-internal-resistance-of-a-cell",
    title: "Potentiometer — internal resistance of a cell",
    goal: "Use the fall of balancing length when a shunt is applied to find r.",
    instrument: "Potentiometer, Leclanché cell, resistance box, galvanometer",
    columns: [
      { key: "R", label: "Shunt resistance R", unit: "Ω", placeholder: "4.0" },
      { key: "l1", label: "Open-circuit length l₁", unit: "cm", placeholder: "75.0" },
      { key: "l2", label: "Closed-circuit length l₂", unit: "cm", placeholder: "50.0" },
    ],
    derived: [
      {
        key: "r",
        label: "Internal resistance r",
        unit: "Ω",
        decimals: 3,
        compute: (row) => {
          const R = num(row.R);
          const a = num(row.l1);
          const b = num(row.l2);
          if (R === null || a === null || b === null || b === 0) return null;
          return (R * (a - b)) / b;
        },
      },
    ],
    formula: "r = R (l₁ − l₂) / l₂   (l₁ open circuit, l₂ with R connected)",
    sample: [
      { R: "4.0", l1: "75.0", l2: "50.0" },
      { R: "4.0", l1: "74.8", l2: "49.9" },
      { R: "6.0", l1: "75.1", l2: "56.3" },
    ],
    result: ({ means }) => ({
      label: "Internal resistance of the cell, r",
      value: means.r ?? null,
      unit: "Ω",
      decimals: 2,
      note: "Use one shunt value per trial; r should not change with R.",
    }),
    expected: { value: 2, unit: "Ω", tolerancePct: 10 },
    tips: [
      "Close the shunt key only while taking the balance point — a cell polarises quickly.",
      "A very small l₂ means R is too large for this cell; try 2–5 Ω.",
    ],
  },

  {
    mode: "numeric",
    slug: "study-of-the-variation-of-resistance-of-a-thermistor-with-temperature",
    title: "Thermistor — resistance against temperature",
    goal: "Show the exponential fall of resistance with temperature and find the material constant B.",
    instrument: "Thermistor bead, beaker, thermometer, ohm-meter, hot plate",
    columns: [
      { key: "theta", label: "Temperature θ", unit: "°C", placeholder: "20" },
      { key: "V", label: "Voltage V", unit: "V", placeholder: "5.0" },
      { key: "I", label: "Current I", unit: "mA", placeholder: "0.500" },
    ],
    derived: [
      {
        key: "R",
        label: "Resistance R",
        unit: "Ω",
        decimals: 0,
        compute: (row) => {
          const v = num(row.V);
          const i = num(row.I);
          if (v === null || i === null || i === 0) return null;
          return v / (i / 1000);
        },
      },
      {
        key: "invT",
        label: "1/T",
        unit: "10⁻³K⁻¹",
        decimals: 4,
        compute: (row) => {
          const theta = num(row.theta);
          if (theta === null) return null;
          const kelvin = theta + 273;
          return kelvin > 0 ? 1000 / kelvin : null;
        },
      },
      {
        key: "lnR",
        label: "ln R",
        decimals: 4,
        compute: (row) => {
          const v = num(row.V);
          const i = num(row.I);
          const R = v !== null && i ? v / (i / 1000) : null;
          return R && R > 0 ? Math.log(R) : null;
        },
      },
    ],
    formula: "R = R₀ e^(B/T)  ⇒  ln R = ln R₀ + B (1/T)  ⇒  gradient = B",
    sample: [
      { theta: "20", V: "5.0", I: "0.500" },
      { theta: "40", V: "5.0", I: "0.962" },
      { theta: "60", V: "5.0", I: "1.712" },
      { theta: "80", V: "5.0", I: "2.840" },
      { theta: "100", V: "5.0", I: "4.505" },
    ],
    graph: {
      xKey: "invT",
      yKey: "lnR",
      xLabel: "1/T (×10⁻³ K⁻¹)",
      yLabel: "ln (R / Ω)",
    },
    result: ({ slope }) => ({
      label: "Material constant of the thermistor, B",
      value: slope ? slope * 1000 : null,
      unit: "K",
      decimals: 0,
      note: slope
        ? `B = gradient × 10³ = ${(slope * 1000).toFixed(0)} K, the thermistor sensitivity.`
        : "Add at least two temperatures to fit ln R against 1/T.",
    }),
    expected: { value: 3000, unit: "K", tolerancePct: 15 },
    tips: [
      "A thermistor is a semiconductor: R falls as temperature rises, opposite to a metal.",
      "Stir the water bath and wait for the reading to settle at each temperature.",
    ],
  },

  {
    mode: "numeric",
    slug: "determination-of-the-pole-strength-and-magnetic-moment-of-a-bar-magnet-using-a-deflection-magnetometer",
    title: "Deflection magnetometer — magnetic moment",
    goal: "Use the tangent-position deflection to compute the magnetic moment and pole strength of a bar magnet.",
    instrument: "Deflection magnetometer, bar magnet, metre scale, compass box",
    columns: [
      { key: "d", label: "Distance d", unit: "m", placeholder: "0.100" },
      { key: "theta", label: "Deflection θ", unit: "°", placeholder: "45" },
      { key: "l", label: "Half length l", unit: "m", placeholder: "0.030" },
    ],
    derived: [
      {
        key: "tanTheta",
        label: "tan θ",
        decimals: 4,
        compute: (row) => {
          const theta = num(row.theta);
          return theta === null ? null : Math.tan((theta * Math.PI) / 180);
        },
      },
      {
        key: "M",
        label: "Magnetic moment M",
        unit: "A·m²",
        decimals: 4,
        compute: (row) => {
          const d = num(row.d);
          const theta = num(row.theta);
          if (d === null || theta === null) return null;
          const tanTheta = Math.tan((theta * Math.PI) / 180);
          // B = H₀ tan θ = (μ₀/4π)·2M/d³  ⇒  M = H₀ tan θ · d³ / (2·μ₀/4π)
          return (B_H * tanTheta * d ** 3) / (2 * MU0_4PI);
        },
      },
      {
        key: "m",
        label: "Pole strength m = M/2l",
        unit: "A·m",
        decimals: 4,
        compute: (row) => {
          const d = num(row.d);
          const theta = num(row.theta);
          const l = num(row.l);
          if (d === null || theta === null || l === null || l === 0) return null;
          const tanTheta = Math.tan((theta * Math.PI) / 180);
          const M = (B_H * tanTheta * d ** 3) / (2 * MU0_4PI);
          return M / (2 * l);
        },
      },
    ],
    formula: "B = H₀ tan θ = (μ₀/4π)·2M/d³  ⇒  M = H₀ tan θ · d³ / (2 × 10⁻⁷),  m = M / 2l   (H₀ = 3.0 × 10⁻⁵ T)",
    sample: [
      { d: "0.100", theta: "45.0", l: "0.030" },
      { d: "0.120", theta: "34.5", l: "0.030" },
      { d: "0.150", theta: "21.0", l: "0.030" },
      { d: "0.080", theta: "57.0", l: "0.030" },
    ],
    result: ({ means }) => ({
      label: "Magnetic moment of the bar magnet, M",
      value: means.M ?? null,
      unit: "A·m²",
      decimals: 4,
      note:
        means.m !== undefined
          ? `Pole strength m = M / 2l = ${means.m.toFixed(4)} A·m.`
          : "Mean over all distances; M must not depend on d.",
    }),
    tips: [
      "Use the tangent (end-on) position: the magnet's axis is perpendicular to the magnetic meridian.",
      "Read the deflection on both sides of the needle and average to cancel zero error.",
    ],
  },

  {
    mode: "numeric",
    slug: "study-of-i-v-characteristics-of-a-semiconductor-diode-forward-and-reverse-bias",
    title: "Diode — I–V characteristics",
    goal: "Record forward and reverse currents and read off the knee voltage of the diode.",
    instrument: "p–n junction diode, variable supply, milli/micro-ammeter, voltmeter",
    columns: [
      { key: "Vf", label: "Forward V", unit: "V", placeholder: "0.60" },
      { key: "If", label: "Forward I", unit: "mA", placeholder: "0.60" },
      { key: "Vr", label: "Reverse V", unit: "V", placeholder: "-2.0" },
      { key: "Ir", label: "Reverse I", unit: "µA", placeholder: "2.0" },
    ],
    formula: "Forward bias: current rises sharply past the knee voltage (≈ 0.7 V for Si). Reverse bias: only a tiny leakage current flows.",
    sample: [
      { Vf: "0.30", If: "0.002", Vr: "-1.0", Ir: "1.0" },
      { Vf: "0.50", If: "0.050", Vr: "-2.0", Ir: "2.0" },
      { Vf: "0.60", If: "0.600", Vr: "-3.0", Ir: "2.5" },
      { Vf: "0.65", If: "1.500", Vr: "-4.0", Ir: "3.0" },
      { Vf: "0.70", If: "5.000", Vr: "-5.0", Ir: "3.5" },
      { Vf: "0.75", If: "12.000", Vr: "-6.0", Ir: "4.0" },
    ],
    graph: {
      xKey: "Vf",
      yKey: "If",
      xLabel: "Forward voltage V (V)",
      yLabel: "Forward current I (mA)",
      fit: false,
    },
    result: ({ rows }) => {
      const forward = rows
        .map((row) => ({ v: num(row.Vf), i: num(row.If) }))
        .filter((entry): entry is { v: number; i: number } => entry.v !== null && entry.i !== null)
        .sort((a, b) => a.v - b.v);
      const knee = forward.find((entry) => entry.i >= 1);
      const leakage = rows
        .map((row) => num(row.Ir))
        .filter((value): value is number => value !== null);
      const meanLeakage = leakage.length
        ? leakage.reduce((a, b) => a + b, 0) / leakage.length
        : null;
      return {
        label: "Knee (threshold) voltage",
        value: knee ? knee.v : null,
        unit: "V",
        decimals: 2,
        note:
          meanLeakage !== null
            ? `Knee read where the forward current first reaches 1 mA. Mean reverse leakage = ${meanLeakage.toFixed(2)} µA.`
            : "The knee is where the forward current first reaches 1 mA.",
      };
    },
    expected: { value: 0.7, unit: "V", tolerancePct: 20 },
    tips: [
      "Reverse-bias current is microamps — switch the meter range or you will read zero.",
      "A series resistor is essential: the diode passes amps once it conducts.",
    ],
  },
];
