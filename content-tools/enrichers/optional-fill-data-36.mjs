// Optional-field content — class-11 physics leftovers. Fills only EMPTY/missing fields.

export const RECORDS = {
  "class-11/physics/heat-and-temperature/01-thermal-energy-heat-temperature": {
    keyPoints: [
      "Heat is energy in transit, temperature is the intensity measure: 1 J flowing is heat; the 30 °C reading is temperature — the cup of tea and the swimming pool can share temperature but not heat content.",
      "Thermal equilibrium means no net heat flow: two bodies at the same temperature exchange energy equally in both directions — zero NET transfer, not zero exchange.",
    ],
    importantStatements: [
      "Heat is the energy transferred between bodies because of a temperature difference, flowing spontaneously from higher to lower temperature.",
      "Temperature is the property that determines the direction of heat flow and becomes equal at thermal equilibrium.",
    ],
  },
  "class-11/physics/heat-and-temperature/heat-and-temperature": {
    formulas: [
      "Heat: Q = mcΔθ — 0.5 kg water raised 20 K takes Q = 0.5 × 4200 × 20 = 42,000 J; the specific heat does the unit work.",
      "Temperature conversions: K = °C + 273.15; °F = (9/5)°C + 32 — 37 °C body = 310.15 K = 98.6 °F.",
    ],
    keyPoints: [
      "Heat flows from hot to cold; temperature measures the tendency to flow — direction comes from temperature, quantity from heat.",
      "Thermal equilibrium is the no-net-flow condition: equal temperatures, zero heat transfer.",
    ],
    importantConcepts: [
      "The zeroth law makes thermometers possible: if A is in equilibrium with C and B with C, A and B are in equilibrium — C (the thermometer) certifies the match. Example: the thermometer reads 37 °C for your body AND for the calibration bath — the law behind every reading.",
      "Specific heat as thermal inertia: water's 4200 J/kg·K dwarfs iron's 450 — the same heat raises water's temperature nine times less. Example: coastal climates stay mild because water's huge c buffers the day-night swing.",
    ],
    examples: [
      "Example: mixing 0.2 kg water at 80 °C with 0.3 kg at 20 °C: equilibrium θ = (0.2×80 + 0.3×20)/0.5 = 44 °C — the calorimetry balance in one line.",
      "Example: a 2 kg iron pan (c = 450) absorbs the same heat as 0.21 kg of water — why the handle heats faster than the contents.",
    ],
    examShortTricks: [
      "For mixing problems, write heat lost = heat gained with the SAME Δθ sign convention — one equation, one unknown.",
      "Quote units with every heat answer: Q in joules, c in J/kg·K — unit slips are half the lost marks.",
    ],
    importantStatements: [
      "Heat is energy transferred due to temperature difference; temperature measures the degree of hotness.",
      "Two bodies in thermal equilibrium have the same temperature, by the zeroth law of thermodynamics.",
    ],
  },
  "class-11/physics/nuclear-physics/03-fission-fusion-2": {
    keyPoints: [
      "Fission splits heavy nuclei (U-235 + n → Ba-141 + Kr-92 + 3n + ~200 MeV); fusion merges light ones (D + T → He-4 + n + 17.6 MeV) — both climb toward iron's binding-energy peak.",
      "Per nucleon, fusion wins: ~3.5 MeV versus fission's ~0.9 — the Sun's engine outperforms reactors by fourfold per unit mass.",
    ],
  },
  "class-11/physics/optics/01-optics-introduction": {
    importantConcepts: [
      "Light travels in straight lines until something bends it: shadows, eclipses and pinhole images are rectilinear propagation made visible. Example: a pinhole camera's inverted image exists because light refuses to curve around the hole's edges.",
      "Ray optics is the short-wavelength approximation: when apertures and obstacles dwarf the wavelength (~500 nm), light behaves as rays; comparable sizes demand wave optics. Example: a doorway diffracts sound (λ ~ 1 m) but not light — the wavelength rule in daily life.",
      "Reflection and refraction are the two interactions: at a mirror boundary light bounces (law of reflection); crossing into a new medium it bends (Snell's law) — every optical instrument is built from these two plus the eye's psychology.",
    ],
  },
  "class-11/physics/optics/02-mirrors-and-lenses": {
    importantConcepts: [
      "Mirrors reflect, lenses refract: the mirror's 1/f = 1/v + 1/u with f = R/2; the lens's 1/f = 1/v − 1/u with f from the maker's formula — same equation shape, different physics.",
      "Sign conventions decide the answer: declare real-is-positive (or Cartesian) once and apply consistently — the algebra keeps the physics honest. Example: object 30 cm from a 10 cm convex lens: 1/v = 1/10 − 1/30 → v = 15 cm real inverted.",
      "The magnification chain: m = −v/u (mirrors) or v/u (lenses with sign care) — magnification is the image's scale, its sign the orientation. Example: the shaving mirror's upright magnified image comes from u < f.",
    ],
  },
  "class-11/physics/refraction-at-plane-surfaces/01-laws-of-refraction-and-refractive-index": {
    keyPoints: [
      "Two laws of refraction: (1) the incident ray, refracted ray and normal lie in one plane; (2) n₁ sin i = n₂ sin r — angles measured from the normal.",
      "Refractive index is the speed ratio: n = c/v — glass n = 1.5 means light slows to 2 × 10⁸ m/s and the wavelength shrinks to λ₀/n while frequency never changes.",
    ],
  },
  "class-11/physics/refraction-through-prisms/01-minimum-deviation-condition": {
    formulas: [
      "Minimum deviation: at δ_m the ray runs symmetrically — i = e and r₁ = r₂ = A/2; the general deviation δ = i + e − A collapses to its minimum.",
      "Index from minimum deviation: μ = sin((A + δ_m)/2)/sin(A/2) — A = 60°, δ_m = 40° gives μ = sin50°/sin30° = 1.53.",
    ],
    keyPoints: [
      "The minimum is where deviation stops and reverses: rotating the prism through δ_m shows the deviation falling, pausing, rising — the experimental signature the spectrometer reads.",
      "At δ_m the internal ray is parallel to the base: the symmetry condition that converts the general formula into the index formula.",
    ],
    importantConcepts: [
      "Why a minimum exists: at grazing incidence the deviation is huge; near normal incidence it is also large; between them the curve dips — the dip is δ_m. Example: plotting δ against i for a 60° prism gives the classic U-curve with minimum near i ≈ 50°.",
    ],
    examples: [
      "Example: water prism (μ = 1.33), A = 60°: δ_m = 2sin⁻¹(1.33 × sin30°) − 60° = 2 × 41.7° − 60° ≈ 23.4° — a real minimum-deviation computation.",
    ],
    universalFacts: [
      "The minimum-deviation method is the spectrometer's standard index measurement: A and δ_m are the only two readings needed — two angles buy a refractive index.",
    ],
    importantStatements: [
      "At minimum deviation the ray passes symmetrically through the prism, with the angle of incidence equal to the angle of emergence.",
      "The refractive index of the prism material follows directly from the prism angle and the minimum deviation.",
    ],
  },
  "class-11/physics/solids/02-semiconductors": {
    importantConcepts: [
      "The band gap divides conductors from insulators: silicon's 1.1 eV gap lets thermal energy free some electrons; diamond's 5.5 eV gap keeps everything bound — the gap is the whole story. Example: silicon doubles its carrier count roughly every 10 K; diamond barely changes.",
      "Doping is chemistry at parts per million: one phosphorus atom per million silicon atoms adds a mobile electron (n-type); boron adds a mobile hole (p-type). Example: the doped crystal conducts 10⁶ times better than pure silicon — impurity as amplifier.",
      "The p-n junction is a one-way valve: forward bias collapses the depletion layer and current flows; reverse bias widens it to near-blocking. Example: the diode's exponential I–V turns AC into DC in every charger.",
    ],
  },
  "class-11/physics/thermal-expansion/01-linear-expansion-and-its-measurement": {
    formulas: [
      "Linear expansion: ΔL = αL₀ΔT — a 10 m steel rail (α = 1.2 × 10⁻⁵/K) lengthens 1.2 mm per 10 K rise.",
      "Measurement: α = ΔL/(L₀ΔT) — the dilatometer compares the specimen's growth against a reference rod.",
    ],
    importantConcepts: [
      "α is tiny but L multiplies it: bridges 100 m long grow centimetres — expansion joints exist because length amplifies a small coefficient. Example: the 1.2 mm per 10 K on a 10 m rail becomes 120 mm on a kilometre of track.",
      "Expansion is symmetric in heating and cooling: the same α governs both — winter contraction tightens railway joints as much as summer heat loosens them.",
    ],
    examples: [
      "Example: a steel metre rule at 30 °C is longer than at 10 °C by ΔL = 1.2 × 10⁻⁵ × 1 × 20 = 0.24 mm — small, but precision measurements must correct for it.",
    ],
    importantStatements: [
      "The increase in length of a solid is proportional to its original length and to the rise in temperature: ΔL = αL₀ΔT.",
      "The coefficient of linear expansion α measures the fractional change in length per kelvin.",
    ],
  },
  "class-11/physics/thermal-expansion/02-cubical-and-superficial-expansion": {
    keyPoints: [
      "Area and volume coefficients follow from α: β ≈ 2α (superficial), γ ≈ 3α (cubical) — steel's 1.2 × 10⁻⁵ becomes 2.4 × 10⁻⁵ per area and 3.6 × 10⁻⁵ per volume.",
      "Isotropic solids expand in proportion in all directions: the three coefficients hold only when expansion is equal along every axis — crystals with direction-dependent α break the rule.",
    ],
  },
  "class-11/physics/vectors/01-scalars-and-vectors": {
    keyPoints: [
      "Scalars carry magnitude only (mass 5 kg, energy 20 J); vectors carry magnitude AND direction (velocity 5 m/s north) — direction is the entire difference between speed and velocity.",
      "The unit vector is pure direction: â = a/|a| — every vector decomposes into magnitude × unit vector; the zero vector is the exception with arbitrary direction.",
    ],
  },
  "class-11/physics/vectors/02-resolution-of-vectors-unit-vectors": {
    keyPoints: [
      "Resolution splits a vector into perpendicular components: aₓ = a cos θ, a_y = a sin θ — the 50 N force at 37° becomes (40, 30) N by the 3-4-5 triangle.",
      "Unit vectors î, ĵ, k̂ are the coordinate grammar: a = aₓî + a_yĵ + a_zk̂ — components plus basis vectors rebuild the vector anywhere in space.",
    ],
    importantStatements: [
      "A vector in a plane may be resolved into two perpendicular components whose vector sum equals the original vector.",
      "The rectangular components of a vector are its projections on the coordinate axes, each equal to the magnitude times the cosine of the angle with that axis.",
    ],
  },
  "class-11/physics/vectors/02-resolution-unit-vectors": {
    keyPoints: [
      "aₓ = a cos θ and a_y = a sin θ: the two projections are the vector's address in the coordinate system — reconstruct with a = √(aₓ² + a_y²).",
    ],
    importantStatements: [
      "The rectangular components of a vector equal the vector's magnitude times the cosine of the angles it makes with the respective axes.",
    ],
  },
};

export const ALIASES = {};
