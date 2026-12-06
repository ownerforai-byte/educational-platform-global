// Physics enrichment — heat, thermodynamics, ideal gas, solids, recent trends.

export const RECORDS = {
  "class-11/physics/heat-and-temperature/01-thermal-energy-heat-and-temperature-cause-and-direction-of-heat-flow": {
    C: [
      "Cause and direction of heat flow — heat is energy in transit driven ONLY by temperature difference, always hot → cold. Example: tea at 80 °C in a 25 °C room cools; ice at 0 °C in the same room absorbs heat — the room is 'cooler than tea' and 'warmer than ice' simultaneously, and heat flows in opposite directions in the two cases.",
      "Thermal energy vs internal energy — thermal energy is the random kinetic energy of molecular motion; internal energy adds potential energy of intermolecular forces. Example: melting ice absorbs 334 kJ/kg with NO temperature rise — the energy goes into internal potential energy (breaking bonds), not into thermal motion.",
      "Heat vs temperature — heat is energy (joules), temperature is the measure of molecular KE (kelvin); a bathtub at 30 °C holds far more thermal energy than a cup at 90 °C. Example: the tub can melt more ice than the cup despite being 'colder' — energy content and temperature are different quantities.",
    ],
    SWAP: {
      formulas: {
        "Heat transfer: Q = m c ΔT": "Sensible heat: Q = mcΔT — 2 kg of water warming 20 K absorbs 2 × 4200 × 20 = 168 kJ; the same heat would raise 2 kg of copper (c = 385) by ~218 K.",
        "Thermal expansion: ΔL = L₀ α ΔT": "Linear expansion: ΔL = L₀αΔT — a 100 m steel bridge (α = 1.2 × 10⁻⁵/K) grows 12 mm over a 10 K swing; expansion joints exist for this arithmetic.",
        "Conduction: Q = -k A (dT/dx)": "Conduction: Q/t = kAΔT/d — a 4 mm glass window (k = 0.8) of 1 m² loses 2,000 W for a 10 K inside-outside difference; double glazing halves d... no, doubles d, halving the loss.",
        "Convection: Q = h A ΔT": "Convection: Q/t = hAΔT — hot-air heating, sea breezes and the boiling pot's roll all transport heat by bulk fluid motion; h depends on flow speed, which is why wind chill is a convection effect.",
        "Radiation: Q = ε σ A (T⁴ - T_s⁴)": "Radiation: Q/t = εσA(T⁴ − T_s⁴) with σ = 5.67 × 10⁻⁸ — a person (A ≈ 1.7 m², ε ≈ 0.97) radiates ~900 W to a 20 °C room; the fourth power is why the Sun's surface temperature dominates the energy budget.",
      },
    },
  },
  "class-11/physics/heat-and-temperature/02-thermal-equilibrium-and-zeroth-law-of-thermodynamics": {
    C: [
      "Thermal contact and heat transfer — bodies in contact exchange energy until temperatures equalise; the exchange direction is set solely by the temperature difference. Example: a thermometer in tea exchanges heat until it reads tea's temperature — the reading IS the equilibrium temperature.",
      "Diathermic and adiabatic walls — diathermic walls pass heat (the tea warms through the cup wall), adiabatic walls block it (the vacuum flask's double wall). Example: the flask's vacuum layer is an engineered adiabatic wall: no conduction, no convection, only radiation remains.",
      "Zeroth law of thermodynamics — if A is in equilibrium with C and B is in equilibrium with C, then A and B are in equilibrium with each other: temperature is a well-defined transitive property. Example: the thermometer (C) agrees with the tea (A) and with the milk (B), so tea and milk share a temperature — the entire practice of thermometry rests on this law.",
    ],
  },
  "class-11/physics/heat-and-temperature/02-thermal-equilibrium-zeroth-law": {
    C: [
      "Thermal equilibrium — no net heat flow between bodies in contact; equal temperatures, unequal energies. Example: a small match flame and a bathtub can share a temperature while carrying wildly different total energy.",
      "Zeroth law statement — A ↔ C equilibrium and B ↔ C equilibrium imply A ↔ B equilibrium: temperature is transitive, which is what makes a thermometer a valid measuring device. Example: the thermometer reads the tea, then reads the milk, and the equality of readings certifies tea–milk thermal comparability.",
      "Measurement role — the thermometer must be small relative to the system so it does not disturb the equilibrium it measures. Example: a massive cold thermometer dipped into a spoonful of tea cools the tea itself — the reading then reports the mixture, not the tea.",
    ],
    KP: [
      "Thermal equilibrium means zero net heat flow — temperatures equal, energies free to differ.",
      "The Zeroth law makes temperature transitive and thermometry possible: A=C and B=C imply A=B.",
      "Convert units before substituting: a thermometer calibrated in °C and a body quoted in K must be reconciled (add 273.15) before comparing equilibria.",
      "Quote the unit with the result: equilibrium temperature '293 K (20 °C)' — kelvin for thermodynamics, celsius for the lab bench.",
    ],
  },
  "class-11/physics/heat-and-temperature/03-change-of-phases-latent-heat": {
    C: [
      "Phase change and its types — melting/freezing (solid ↔ liquid) and vaporisation/condensation (liquid ↔ gas) occur at constant temperature; sublimation (solid → gas, dry ice) skips the liquid. Example: ice water stays at 0 °C until the last crystal melts — the thermometer pauses while the phase does the work.",
      "Latent heat and its calculation — Q = mL with L_f = 334 kJ/kg (ice) and L_v = 2,260 kJ/kg (water): vaporisation costs ~7× fusion because ALL intermolecular bonds must break, not just loosen. Example: 0.1 kg of steam condensing on skin releases 226 kJ — worse than the same mass of boiling water (42 kJ), the scald lesson hidden in the table.",
      "Triple point and critical point — the triple point (0.01 °C, 0.006 atm for water) is where solid, liquid and gas coexist; the critical point (374 °C, 218 atm) beyond which liquid and gas become indistinguishable. Example: above the critical point there is no boiling, because 'liquid' has stopped being a meaningful category — supercritical CO₂ decaffeinates coffee this way.",
      "Heat transfer during phase changes — the temperature plateau on a heating curve IS the latent heat; conduction delivers the energy, the phase change absorbs it. Example: the flat segment of an ice-to-steam curve at 0 °C consumes 334 kJ/kg — five times the energy of heating the same water from 0 to 20 °C.",
      "Applications — sweating (L_v cooling the skin), pressure cooking (raised pressure raises boiling point), freeze-drying (sublimation under vacuum). Example: sweat at 37 °C removing 2,260 kJ/kg is the body's most powerful cooling mechanism — a litre of sweat dumps as much heat as a 1 kW heater runs for 37 minutes.",
    ],
    SWAP: {
      formulas: {
        "Heat for phase change: Q = mL": "Phase-change heat: Q = mL — melting 0.5 kg of ice needs 0.5 × 334,000 = 167 kJ at constant 0 °C; the temperature does not move while the phase does.",
        "Latent heat of fusion: L_f": "Latent heat of fusion L_f = 334 kJ/kg for ice–water: the energy that loosens the crystal lattice without raising molecular speed — why ice boxes hold 0 °C so stubbornly.",
        "Latent heat of vaporization: L_v": "Latent heat of vaporisation L_v = 2,260 kJ/kg for water: ~7× the fusion value because vaporisation breaks ALL remaining attractions, not just loosens them.",
        "Specific latent heat: L = Q/m": "Specific latent heat: L = Q/m, units J/kg — measured by a calorimeter: melt a known mass, divide the electrical energy supplied by the mass melted.",
        "Molar latent heat: L_m = Q/n": "Molar latent heat: L_m = Q/n in J/mol — water's 6.0 kJ/mol (fusion) vs 40.7 kJ/mol (vaporisation); molar values let different substances be compared per molecule.",
        "Phase change energy: ΔU = Q = mL": "Internal energy in a phase change: ΔU = mL at constant temperature — for vaporisation, ΔU = mL − pΔV; most of the 2,260 kJ/kg goes to separating molecules, only ~170 kJ/kg to pushing back the atmosphere.",
      },
    },
  },
  "class-11/physics/heat-and-temperature/04-quantity-of-heat": {
    SWAP: {
      formulas: {
        "Heat transfer: Q = mcΔT": "Sensible heat: Q = mcΔT — 0.5 kg aluminium (c = 900) warming 40 K absorbs 18 kJ; the same heat warms 0.5 kg water by only 8.6 K because c_water = 4200.",
        "Heat capacity: C = Q/ΔT": "Heat capacity: C = Q/ΔT = mc — the whole object's capacity in J/K; a full 2 kg copper kettle has C = 2 × 385 = 770 J/K, the number the calorimetry equation actually uses.",
        "Molar heat capacity: Cₘ = Q/(nΔT)": "Molar heat capacity: Cₘ = Q/(nΔT) — 1 mol of monatomic gas needs (3/2)R = 12.5 J/K; molar values compare substances per particle rather than per kilogram.",
        "Latent heat: Q = mL": "Latent heat: Q = mL — 0.1 kg of steam condensing releases 0.1 × 2,260,000 = 226 kJ at constant 100 °C; the phase change outranks any sensible heating.",
        "Specific latent heat: L = Q/m": "Specific latent heat: L = Q/m in J/kg — ice 334,000, water 2,260,000; the ratio L_v/L_f ≈ 7 says breaking ALL bonds costs seven times loosening them.",
      },
    },
  },
  "class-11/physics/heat-and-temperature/quantity-of-heat": {
    C: [
      "Heat as energy in transit — measured in joules; a body never 'contains heat', it contains internal energy; heat is what flows. Example: 200 J 'of heat' means 200 J transferred, not stored — the distinction examiners check.",
      "Quantity of heat by temperature change — Q = mcΔθ for sensible heating: 2 kg water through 20 K takes 2 × 4200 × 20 = 168 kJ. Example: the same 168 kJ through the same rise needs only 0.4 kg of water — mass and specific heat both scale the answer.",
      "Quantity of heat by phase change — Q = mL at constant temperature: 0.5 kg ice melting takes 0.5 × 334,000 = 167 kJ without a single degree of warming. Example: the two formulas stack — ice at −10 °C to steam at 110 °C needs five separate Q terms added in order.",
    ],
    KP: [
      "Q = mcΔθ for temperature change: 2 kg water through 20 K takes 168 kJ — mass, specific heat and rise multiply line by line.",
      "Q = mL at a change of state: 0.5 kg ice melts for 167 kJ at constant 0 °C — no temperature change, all latent.",
      "Convert units before substituting: grams to kg and °C changes equal K changes (only differences matter) — but absolute temperatures in gas laws do NOT transfer between scales.",
      "Quote the unit with the result: 'Q = 168 kJ' or 1.68 × 10⁵ J — the joule is the SI unit; calories need a stated conversion (1 cal = 4.186 J).",
    ],
  },
  "class-11/physics/heat-and-temperature/temperature-scales": {
    C: [
      "Temperature vs heat distinction — temperature measures average molecular KE (intensive); heat is total energy transferred (extensive). Example: a spark at 2,000 °C and a radiator at 60 °C — the spark would not warm a room; temperature is not amount.",
      "Celsius, Fahrenheit and Kelvin characteristics — Celsius anchors at water's freezing/boiling (0/100), Fahrenheit at 32/212, Kelvin at absolute zero with the same degree size as Celsius. Example: −40° is the crossover point where °C and °F read equal — the only temperature both scales agree on by construction.",
      "Absolute zero and its significance — 0 K = −273.15 °C is where molecular motion reaches its quantum minimum; unattainable (third law) but approachable (10⁻⁹ K labs). Example: at 0 K an ideal gas would occupy zero volume — extrapolating Charles' law to V = 0 is how Kelvin's scale was originally defined.",
      "Kelvin in thermodynamic calculations — gas laws and radiation laws use T only in kelvin: PV = nRT and Stefan's T⁴ both demand it. Example: doubling 20 °C to 40 °C is NOT doubling temperature — 293 K to 313 K is only a 7 % rise; the T⁴ radiation law punishes the mistake with a factor-of-4 error.",
      "Scale conversions in practice — K = °C + 273.15, °F = (9/5)°C + 32, °C = (°F − 32) × 5/9. Example: a 98.6 °F fever is (98.6 − 32) × 5/9 = 37 °C = 310 K — one temperature, three costumes, one physics.",
    ],
    SWAP: {
      formulas: {
        "K = °C + 273.15": "Kelvin conversion: K = °C + 273.15 — 25 °C is 298.15 K; gas-law problems that use °C directly fail because the scale's zero is wrong, not the arithmetic.",
        "°F = (9/5)°C + 32": "Fahrenheit conversion: °F = (9/5)°C + 32 — a 37 °C body temperature is 98.6 °F; the 9/5 slope says a Fahrenheit degree is 5/9 the size of a Celsius degree.",
        "°C = (°F - 32) × 5/9": "Reverse conversion: °C = (°F − 32) × 5/9 — 68 °F is 20 °C, the room-temperature anchor both scales share; forgetting the −32 shifts every answer by 18 °C.",
        "K = (°F + 459.67) × 5/9": "Fahrenheit to kelvin directly: K = (°F + 459.67) × 5/9 — 32 °F (water freezing) gives 273.15 K; the 459.67 is absolute zero expressed in Fahrenheit degrees.",
        "Ideal gas law: PV = nRT": "Temperature's role in gas laws: PV = nRT with T in kelvin ONLY — doubling kelvin temperature at fixed volume doubles pressure; the same doubling in °C barely changes anything.",
        "Kinetic energy: <KE> = (3/2)kT": "Kinetic temperature: ⟨KE⟩ = (3/2)kT — at 300 K, ⟨KE⟩ = 6.2 × 10⁻²¹ J per molecule; temperature IS average molecular kinetic energy, which is why absolute zero is motion's floor.",
      },
    },
  },
  "class-11/physics/ideal-gas/02-molecular-properties-of-matter": {
    SWAP: {
      examShortTricks: {
        "\"N = (mass/M) × N_A.\"": "N = (mass/M) × N_A: 4 g of helium (M = 4) is 1 mol = 6.022 × 10²³ atoms — molecule counting for gas-law problems runs through the mole, and the molar mass is the bridge.",
      },
    },
  },
  "class-11/physics/ideal-gas/03-kinetic-molecular-model-of-an-ideal-gas": {
    SWAP: {
      importantNotes: {
        "KE_avg = (3/2)kT.": "Average kinetic energy ⟨KE⟩ = (3/2)kT per molecule — 6.2 × 10⁻²¹ J at 300 K for ANY gas; temperature is this energy in disguise, which is why heavier molecules move slower at the same T.",
      },
    },
  },
  "class-11/physics/ideal-gas/04-derivation-of-pressure-exerted-by-gas": {
    KP: [
      "Pressure derivation P = ⅓ρc̄² = Nmc̄²/3V: each molecule's wall collision transfers 2mvₓ momentum, and summing over N molecules averaging vₓ² = c̄²/3 gives the result — pressure is momentum transfer per area per time.",
    ],
  },
  "class-11/physics/ideal-gas/04-heat-capacities-gases": {
    SWAP: {
      formulas: {
        "Mayer's relation: $C_p - C_v = R$": "Mayer's relation: C_p − C_v = R (8.314 J/mol·K) — the extra heat at constant pressure pays for expansion work pΔV; for a monatomic gas C_v = 12.5 and C_p = 20.8 J/mol·K, differing by exactly R.",
      },
    },
  },
  "class-11/physics/ideal-gas/06-boltzmann-constant-root-mean-square-speed": {
    KP: [
      "Boltzmann constant k_B = R/N_A = 1.38 × 10⁻²³ J/K — the gas constant per MOLECULE; it converts kelvin into joules of molecular energy via ⟨KE⟩ = (3/2)k_BT.",
    ],
  },
  "class-11/physics/ideal-gas/07-heat-capacities-of-gases-and-solids": {
    KP: [
      "C_p − C_v = R for ideal gases and γ = C_p/C_v = 1 + 2/f (f = degrees of freedom): monatomic f = 3 → γ = 5/3; diatomic f = 5 → γ = 7/5 — the γ values that decide adiabatic behaviour and sound speed.",
    ],
  },
  "class-11/physics/rate-of-heat-flow/01-conduction-thermal-conductivity-and-measurement": {
    KP: [
      "Heat flows from hot to cold spontaneously — Fourier's law quantifies the rate: dQ/dt = kAΔT/d; conductivity k ranks materials (copper 400, glass 0.8, air 0.024 W/m·K).",
    ],
    SWAP: {
      formulas: {
        "Fourier's law: dQ/dt = kAΔT/d": "Fourier's law: dQ/dt = kAΔT/d — a 1 m² glass window 4 mm thick with 20 K across it loses 0.8 × 1 × 20/0.004 = 4,000 W; the d in the denominator is why thickness insulates.",
        "Thermal conductivity unit: W/(m·K)": "Conductivity units: W/(m·K) — watts per metre thickness per kelvin difference; copper 400, brick 0.6, styrofoam 0.03 — three orders of magnitude between a conductor and an insulator.",
        "Temperature gradient: dT/dx": "Temperature gradient: dT/dx in K/m — for the window above, 20 K/0.004 m = 5,000 K/m; heat flow is proportional to this slope, the thermal analogue of a potential gradient.",
      },
    },
  },
  "class-11/physics/rate-of-heat-flow/03-radiation-black-body": {
    KP: [
      "A good absorber is a good emitter (Kirchhoff): blackened surfaces both absorb and radiate best — the thermos flask silvered inside exploits the converse (poor absorber = poor emitter).",
    ],
    SWAP: {
      importantNotes: {
        "Stefan–Boltzmann: E = σAT⁴.": "Stefan–Boltzmann: E = σAT⁴ with σ = 5.67 × 10⁻⁸ W/m²K⁴ — a person at 300 K radiates ~900 W net to a 293 K room; the T⁴ law is why doubling temperature multiplies radiation sixteenfold.",
      },
    },
  },
  "class-11/physics/rate-of-heat-flow/04-stefan-boltzmann-law": {
    KP: [
      "T → 2T multiplies radiated power by 16 (2⁴ from the fourth power) — a filament at 3,000 K radiates 81× what it would at 1,000 K; the exponent is why white-hot is so much brighter than red-hot.",
    ],
  },
  "class-11/physics/rate-of-heat-flow/05-stefan-boltzmann-law": {
    SWAP: {
      importantNotes: {
        "Stefan–Boltzmann: E = σAT⁴.": "Stefan–Boltzmann: P = εσAT⁴ — the Sun (T = 5,800 K, R = 7 × 10⁸ m) radiates 3.8 × 10²⁶ W by this law alone; every stellar luminosity estimate starts from it.",
      },
    },
  },
  "class-11/physics/recent-trends-in-physics/02-universe-big-bang-and-hubble-law-expansion-of-the-universe": {
    SWAP: {
      formulas: {
        "Hubble's Law: $v = H_0 d$": "Hubble's law: v = H₀d with H₀ ≈ 70 km/s/Mpc — a galaxy 100 Mpc away recedes at 7,000 km/s; redshift measurements of distant galaxies plotted against distance give the straight line that defines cosmic expansion.",
        "Hubble time: $t_H = \\frac{1}{H_0}$": "Hubble time: t_H = 1/H₀ ≈ 14 billion years — the age the universe would have if expansion had always run at today's rate; the measured cosmic age (13.8 Gyr) hovers near it.",
      },
    },
  },
  "class-11/physics/recent-trends-in-physics/02-universe-big-bang": {
    SWAP: {
      examShortTricks: {
        "\"v (km/s) = 70 × d (Mpc).\"": "v (km/s) = 70 × d (Mpc): a galaxy 10 Mpc away recedes at 700 km/s — quote H₀ ≈ 70 km/s/Mpc and the redshift distance follows in one multiplication; the reciprocal of 70 gives the ~14 Gyr age estimate.",
      },
    },
  },
  "class-11/physics/recent-trends-in-physics/03-dark-matter-black-holes": {
    KP: [
      "Dark matter: galaxies rotate as if holding 5× more mass than visible — flat rotation curves beyond the visible edge are the evidence; it neither emits nor absorbs light, only gravitates.",
      "Black holes: escape velocity exceeds c when mass compresses inside r_s = 2GM/c² — the Sun would need squeezing to 3 km radius; nothing, including light, escapes from within the Schwarzschild radius.",
    ],
  },
  "class-11/physics/thermodynamics/01-first-law": {
    C: [
      "First law statement — ΔU = Q − W: heat added to a system raises internal energy and/or does work; energy is conserved with heat and work as the two currencies. Example: 100 J in with 30 J of expansion work done leaves ΔU = 70 J — the sign convention (Q in positive, W by system positive) must be stated.",
      "Isobaric process — pressure constant, W = pΔV: an expanding gas pushes the piston and pays work out of the heat supplied. Example: 1 mol ideal gas expanding 10 L at 10⁵ Pa does 1,000 J of work — that energy leaves as mechanical output, not as temperature rise.",
      "Isochoric and isothermal — isochoric (V constant) does NO work (W = 0, so ΔU = Q); isothermal (T constant) does work at the expense of internal energy via heat input. Example: heating a sealed rigid can is isochoric — every joule becomes temperature; an ideal gas isothermally compressed must have all the work leave as heat.",
      "Adiabatic process — Q = 0, so ΔU = −W: the gas pays for expansion out of its own internal energy and cools. Example: a cycle pump warms because compression (Q = 0) drives ΔU up; a spray can cools for the mirror reason — the first law with Q = 0 is the whole story.",
    ],
    T: [
      "Apply the first law to an isobaric expansion: gas absorbs 500 J, pushes the piston doing 200 J of work — ΔU = 500 − 200 = 300 J, raising temperature; state the sign convention used in the same line.",
    ],
    KP: [
      "An isobaric expansion does work W = pΔV — the gas pays for pushing; isochoric does none (ΔV = 0), which is why rigid heating is all temperature.",
      "Convert units before substituting: litres to m³ (1 L = 10⁻³ m³) and atm to Pa (1 atm = 1.013 × 10⁵ Pa) before W = pΔV — a litre-atmosphere is 101.3 J, the conversion most numericals hinge on.",
      "Quote the unit with the result: 'W = 1,000 J, ΔU = 300 J' — the joule throughout; calories need explicit conversion (1 cal = 4.186 J).",
    ],
    SWAP: {
      formulas: {
        "An isobaric expansion does work": "Isobaric work: W = pΔV — 10⁵ Pa pushing a piston 10⁻² m³ does 1,000 J; on a p–V diagram it is the area under the horizontal line.",
      },
      importantNotes: {
        "Do not skip the unit conversion.": "Do not skip the unit conversion: p in atm with V in litres must become Pa and m³ before W = pΔV — the answer otherwise differs by five orders of magnitude, and the marker sees it instantly.",
      },
      examShortTricks: {
        "SI units first, then the formula.": "SI units first, then the formula: convert everything (Pa, m³, J) before touching ΔU = Q − W — the first law is bookkeeping, and bookkeeping in mixed currencies fails.",
      },
      universalFacts: {
        "An isobaric expansion does work": "An isobaric expansion does work on the surroundings: W = pΔV > 0 — the energy leaves as mechanical work, which is why an expanding gas cools less under heating than a rigid one.",
      },
    },
  },
  "class-11/physics/solids/01-energy-bands-in-solids": {
    C: [
      "Band formation — bringing N atoms together splits each atomic level into N closely-spaced levels forming continuous bands: valence band (filled, bonding states) and conduction band (empty, free-electron states). Example: silicon's 4 valence electrons fill its valence band completely, leaving the conduction band empty — the band picture behind every semiconductor statement.",
      "Band gap Eg = Ec − Ev — the forbidden zone between bands; conductors have overlapping bands (no gap), semiconductors a small gap (Si 1.1 eV), insulators a large one (diamond 5.5 eV). Example: 1.1 eV is the photon energy threshold for silicon — visible light (1.6–3 eV) can excite carriers, infrared cannot, which is why silicon is opaque to visible and transparent to IR.",
      "Classification by gap — conductor (bands overlap or partially filled), semiconductor (small gap, thermally excitable), insulator (large gap, thermally unreachable). Example: at room temperature kT ≈ 0.026 eV, far below silicon's 1.1 eV gap — yet ~10¹⁰ thermal carriers per cm³ still appear, enough to conduct measurably.",
    ],
    KP: [
      "Convert units before substituting: band gaps quoted in eV convert to joules (1 eV = 1.6 × 10⁻¹⁹ J) before entering kT comparisons — Si's 1.1 eV is 1.76 × 10⁻¹⁹ J.",
      "Quote the unit with the result: 'Eg = 1.1 eV' or '1.76 × 10⁻¹⁹ J' — electron-volts for band diagrams, joules for thermal comparisons.",
    ],
    SWAP: {
      formulas: {
        "Band gap Eg=Ec−Ev.": "Band gap: Eg = Ec − Ev — conduction-band minimum minus valence-band maximum; Si 1.1 eV, Ge 0.7 eV, diamond 5.5 eV — the single number that sorts conductors from insulators.",
      },
      examShortTricks: {
        "Band gap Eg=Ec−Ev.": "Band gap Eg = Ec − Ev: compare it with kT (0.026 eV at room temperature) — gap ≫ kT means insulator, gap a few eV means semiconductor whose carriers thermally appear in small numbers.",
      },
    },
  },
  "class-11/physics/solids/02-semiconductors": {
    SWAP: {
      formulas: {
        "Mass action law: $np = n_i^2$": "Mass action law: np = n_i² — doping n-type raises n and FORCES p down proportionally; a phosphorus-doped Si with n = 10²² /m³ has p = (1.5 × 10¹⁶)²/10²² ≈ 2 × 10¹⁰ /m³ — a million-fold majority/minority imbalance.",
      },
      examShortTricks: {
        "Intrinsic: pure, n=p, mid-gap E_F.": "Intrinsic: pure crystal, n = p = n_i, Fermi level mid-gap. Extrinsic: doped, majority carriers set by the dopant — quote np = n_i² as the law connecting them and the whole doping chapter is one equation.",
        "np = n_i² always at equilibrium.": "np = n_i² always at equilibrium: multiply the majority and minority concentrations in ANY doped sample and you recover the intrinsic square — the identity that makes diode physics predictable.",
      },
    },
  },
  "class-11/physics/quantity-of-heat/01-heat-mass-and-temperature-dependency": {
    SWAP: {
      examples: {
        "Application of Heat (H) — Mass and Temperature Dependency": "H depends on mass and temperature rise: heating 2 kg of water 20 K takes 168 kJ while 1 kg takes 84 kJ — double either mass or rise and the heat doubles; the cup vs bathtub comparison is this proportionality in daily life.",
      },
    },
  },
  "class-11/physics/quantity-of-heat/02-specific-heat-capacity": {
    SWAP: {
      importantNotes: {
        "Q = mcΔT; C = mc.": "Q = mcΔT with heat capacity C = mc: 2 kg water (c = 4200) has C = 8,400 J/K — the whole-object number calorimetry actually uses; heat capacity scales with mass, specific heat does not.",
        "Water's c = 4200 J/kgK.": "Water's c = 4200 J/kgK is anomalously high — it absorbs 5× the heat of iron (c = 450) per kg per kelvin; this is why water cools engines, moderates coastal climates and dominates calorimetry.",
      },
    },
  },
  "class-11/physics/quantity-of-heat/03-specific-heat-units-and-dimensions": {
    C: [
      "Specific heat definition — heat per unit mass per unit temperature rise: c = Q/(mΔθ). Example: 4,200 J raises 1 kg water by 1 K — the definition, the number and the unit (J kg⁻¹ K⁻¹) in one sentence.",
      "Q = mcΔθ — the working equation: 0.5 kg copper (c = 385) through 100 K absorbs 19.25 kJ. Example: the same heat would push 0.5 kg water (c = 4200) only 9.2 K — specific heat is the thermal inertia per kilogram.",
      "Dimensions of c — from Q = mcΔθ: [c] = [Q]/([m][Δθ]) = L²T⁻²K⁻¹. Example: the same dimensions as (velocity)²/temperature — a hint that specific heat connects microscopic speeds to macroscopic temperature.",
      "Heat capacity vs specific heat — C = mc (J/K, whole object) vs c (J/kg·K, per unit mass). Example: a 2 kg copper block has C = 770 J/K but c = 385 J/kg·K — double the mass and C doubles while c stays put.",
    ],
    KP: [
      "SI unit J kg⁻¹ K⁻¹: water 4200, copper 385, aluminium 900 — the three values most numericals quote.",
      "Water has a large specific heat: it absorbs ~5× iron's heat per kg per kelvin — the physical reason behind coolers, climate moderation and calorimeter design.",
      "Dimensions follow from Q = mcΔθ: [c] = L²T⁻²K⁻¹ — check it once and dimensional questions in this topic become free marks.",
    ],
    SWAP: {
      formulas: {
        "Q = mc Δθ": "Q = mcΔθ: 0.5 kg copper through 100 K takes 0.5 × 385 × 100 = 19.25 kJ — mass, specific heat and rise, multiplied in that order.",
        "[c] = [L^2 T^-2 K^-1]": "Dimensions: [c] = L²T⁻²K⁻¹, from [Q]/([m][Δθ]) = ML²T⁻²/(M·K) — the kelvin rides through because temperature differences carry their own dimension.",
      },
      confusion: {
        "c and C are different. C = mc.": "c and C are different: c is specific heat (per kg, J/kg·K), C = mc is heat capacity (whole object, J/K) — a 2 kg block: c = 385, C = 770; using C where c belongs (or the reverse) scales the answer by the mass.",
      },
      universalFacts: {
        "Q = mc Δθ": "Q = mcΔθ is linear in all three factors: double the mass, the rise or the specific heat and the heat doubles — the proportionality calorimetry's mixing problems exploit.",
        "[c] = [L^2 T^-2 K^-1]": "[c] = L²T⁻²K⁻¹ — the same dimensions as speed² per kelvin, the microscopic hint that specific heat measures how much molecular kinetic energy a kelvin buys.",
      },
    },
  },
  "class-11/physics/quantity-of-heat/04-heat-capacity-thermal-capacity": {
    SWAP: {
      examples: {
        "Application of Heat Capacity (Thermal Capacity, C′)": "Heat capacity in practice: a 2 kg cast-iron pan (C = 2 × 450 = 900 J/K) stays hot long after leaving the stove — its large C means a small ΔT per joule lost; the same reason oil-filled radiators warm rooms steadily.",
      },
      formulas: {
        "Relation: C' = W × 4200": "Water equivalent: W = C′/4200 — a body with C′ = 8,400 J/K behaves thermally like 2 kg of water; expressing heat capacity as 'water equivalent kg' makes mixture problems one-step.",
      },
      universalFacts: {
        "(what he called ~|~ quantity of heat ~|~ ) is different from": "What Black called 'quantity of heat' (heat capacity C′ = Q/Δθ) differs from specific heat (c = C′/m) — the historical confusion between the whole-object and per-mass versions is why both terms survive in the syllabus.",
      },
    },
  },
  "class-11/physics/quantity-of-heat/04-specific-latent-heat-of-fusion-and-vaporization": {
    C: [
      "Latent heat of fusion — energy to melt without temperature change: L_f = 334 kJ/kg for ice; the crystal loosens, molecular speeds stay. Example: 0.2 kg ice at 0 °C absorbing 66.8 kJ becomes water STILL at 0 °C.",
      "Latent heat of vaporisation — energy to vaporise: L_v = 2,260 kJ/kg for water, ~7× L_f because ALL intermolecular bonds must break, not just loosen. Example: 0.2 kg steam condensing releases 452 kJ — more than twice what the same mass of boiling water releases cooling to 0 °C (84 kJ).",
      "Q = mL at constant temperature — the heating curve's plateau: melting and boiling both hold temperature while energy flows. Example: heating ice from −20 to +110 °C needs five terms: sensible(ice) + fusion + sensible(water) + vaporisation + sensible(steam), added in journey order.",
    ],
    KP: [
      "Fusion is solid to liquid: Q = mL_f with L_f = 334 kJ/kg — the bond-loosening cost, absorbed on melting and released identically on freezing.",
      "Vaporisation is liquid to gas: Q = mL_v with L_v = 2,260 kJ/kg — the bond-breaking cost, ~7× fusion; steam burns are this number applied to skin.",
      "L is heat per unit mass (J/kg), measured at constant temperature — the plateau on the heating curve; convert grams to kg before multiplying.",
    ],
    SWAP: {
      formulas: {
        "Q = mcΔT": "Sensible heat before/after the phase change: Q = mcΔT — ice warming from −20 to 0 °C takes 0.2 × 2100 × 20 = 8.4 kJ BEFORE any melting starts.",
        "Q = mL": "Latent heat: Q = mL — then 0.2 kg ice melts for 0.2 × 334,000 = 66.8 kJ at constant 0 °C; the plateau consumes forty times the preceding warming.",
      },
      examShortTricks: {
        "Do the journey in order.": "Do the journey in order: −20 °C ice → 0 °C ice (sensible) → water at 0 °C (fusion) → 100 °C water (sensible) → steam (vaporisation) → 110 °C steam (sensible) — five Q terms, summed in sequence; skipping a segment is the standard lost mark.",
      },
    },
  },
  "class-11/physics/quantity-of-heat/05-principle-of-calorimetry": {
    SWAP: {
      examples: {
        "Application of Principle of Calorimetry (Method of Mixtures)": "Method of mixtures: hot metal into cool water — heat lost = heat gained: m₁c₁(T₁ − T) = m₂c₂(T − T₂) + calorimeter term; a 0.2 kg iron block at 100 °C into 0.3 kg water at 20 °C settles at ~23.5 °C, and the equation solves for any one unknown.",
      },
    },
  },
  "class-11/physics/quantity-of-heat/06-newtons-law-of-cooling-statement": {
    SWAP: {
      examples: {
        "Application of Newton's Law of Cooling — Statement": "Newton's cooling law applied: a cup of tea at 80 °C in a 25 °C room cools fastest initially (rate ∝ excess 55 K) and slows as the excess shrinks — the rate of fall of temperature is proportional to (θ − θ₀), valid for small excesses.",
      },
    },
  },
  "class-11/physics/quantity-of-heat/06-triple-point": {
    C: [
      "Triple point definition — the unique temperature and pressure where solid, liquid and gas coexist in equilibrium: water's is 273.16 K at 611.7 Pa. Example: the kelvin was defined so water's triple point is exactly 273.16 K — a reproducible fixed point every laboratory can realise.",
      "Why a fixed point matters — phase coexistence pins BOTH temperature and pressure: boil water at reduced pressure and it stays at the triple temperature until one phase exhausts. Example: a vacuum flask with water inside and pressure pumped below 611.7 Pa holds the mixture at exactly 273.16 K — a thermostat with no electronics.",
      "Phase diagram geometry — the triple point is where the fusion, vaporisation and sublimation curves meet; above the critical point the liquid–gas line ends. Example: water's fusion curve leans BACKWARD (ice is less dense) — the one slope direction that makes ice skating and glacier flow possible.",
    ],
    KP: [
      "Convert units before substituting: triple-point pressure 611.7 Pa is tiny (0.6 % of an atmosphere) — quoting it in atm (0.006 atm) hides how special the condition is.",
      "Quote the unit with the result: T = 273.16 K (0.01 °C) and p = 611.7 Pa — kelvin because the point DEFINES the kelvin; pascal because the pressure is part of the definition.",
    ],
    SWAP: {
      importantNotes: {
        "Do not skip the unit conversion.": "Do not skip the unit conversion: 611.7 Pa vs 1.013 × 10⁵ Pa atmospheric — the triple point sits at 0.6 % of atmospheric pressure, which is why it cannot be observed in an open beaker.",
      },
      examShortTricks: {
        "SI units first, then the formula.": "SI units first: triple point 273.16 K and 611.7 Pa — quote both with units; the kelvin scale is DEFINED by this point, so '0.01 °C' alone is half an answer.",
      },
    },
  },
};

export const ALIASES = {};
