// Optional-field content — class-12 physics: final 11 records. Fills only EMPTY/missing fields.

export const RECORDS = {
  "class-12/physics/communication-systems/02-modulation-amplitude-modulation-and-frequency-modulation": {
    formulas: [
      "AM wave: V_c(1 + m sin ω_m t) with modulation index m = A_m/A_c ≤ 1 — m = 0.5 means the carrier amplitude swings ±50 % at the audio rate.",
      "AM spectrum: carrier ω_c plus sidebands ω_c ± ω_m — the message occupies a band of width 2f_m (10 kHz for 5 kHz audio); FM needs ~200 kHz per channel.",
    ],
    keyPoints: [
      "AM varies amplitude (envelope carries the message, noise-prone — noise adds amplitude too); FM varies frequency (noise-resistant, constant amplitude) — the broadcast bands split on this trade.",
      "Antennas need λ/4: a 5 kHz audio wave would need a 15 km antenna — modulation hoists the message onto a high-frequency carrier that radiates from practical sizes.",
    ],
    importantConcepts: [
      "Modulation's three reasons: (1) low-frequency signals radiate poorly (antenna size ∝ wavelength); (2) baseband signals overlap — each station needs its own carrier band; (3) multiplexing shares one channel across many messages. Example: hundreds of AM stations coexist because each rides its own 10 kHz slice of spectrum.",
      "Demodulation recovers the message: a diode envelope-detector's RC circuit follows the AM envelope and ignores the carrier. Example: the crystal radio's earphone reproduces the audio directly from the broadcast tower's wave.",
    ],
    examples: [
      "Example: an AM station at 1 MHz carrying 5 kHz audio — sidebands at 995 kHz and 1005 kHz; the receiver's bandpass filter selects the carrier's neighbourhood.",
      "Example: FM's constant-amplitude immunity — static (amplitude noise) is clipped away by the limiter before frequency discrimination, which is why FM sounds clean in a car.",
    ],
    universalFacts: [
      "The AM broadcast band (540–1700 kHz) hosts ~116 stations at 10 kHz spacing; the FM band (88–108 MHz) hosts ~100 at 200 kHz — bandwidth is the shared resource.",
      "Modulation index m > 1 causes overmodulation distortion — the envelope no longer mirrors the message; broadcast practice keeps m ≤ 1.",
    ],
    importantStatements: [
      "Modulation superimposes a low-frequency message on a high-frequency carrier so that the signal can be radiated efficiently and separated from other signals.",
      "In amplitude modulation the carrier's amplitude varies with the message while its frequency remains constant.",
    ],
  },
  "class-12/physics/current-electricity/02-ohms-law": {
    keyPoints: [
      "Ohm's law V = IR holds at constant temperature: a straight I–V line through the origin; a filament lamp's curved I–V (R rises as it heats) is the law's most famous exception.",
    ],
  },
  "class-12/physics/current-electricity/04-kirchhoffs-laws": {
    keyPoints: [
      "Kirchhoff's two laws: junction rule (ΣI_in = ΣI_out — charge conservation) and loop rule (ΣΔV = 0 around any closed loop — energy conservation).",
    ],
  },
  "class-12/physics/electrostatics/01-coulombs-law": {
    keyPoints: [
      "Coulomb's law F = kq₁q₂/r² with k = 9 × 10⁹ N·m²/C²: two 1 μC charges 3 cm apart push with 10 N — inverse-square, along the line joining the charges.",
    ],
  },
  "class-12/physics/electrostatics/05-dielectrics": {
    keyPoints: [
      "A dielectric multiplies capacitance by K: C = KC₀ — paper (K ≈ 3) turns a 2 μF air capacitor into 6 μF; the polarised dielectric's bound charges oppose the field.",
    ],
  },
  "class-12/physics/emi/01-faradays-laws": {
    keyPoints: [
      "Faraday's law ε = −dΦ/dt with Φ = NBA cos θ: a 100-turn coil (50 cm²) in 0.2 T flipped 90° in 0.1 s induces ε = 1 mWb/0.1 s = 10 V — the rate of flux change IS the emf.",
    ],
  },
  "class-12/physics/emi/02-lenzs-law": {
    keyPoints: [
      "Lenz's law: the induced current opposes the CHANGE producing it — approaching magnet repelled, departing magnet attracted; the minus sign is conservation of energy in action.",
    ],
  },
  "class-12/physics/emi/03-self-mutual-induction": {
    keyPoints: [
      "Self-inductance L = NΦ/I: the coil's own back-emf ε = −L dI/dt; a 2 H coil carrying 3 A stores U = ½LI² = 9 J — the spark at switch-off is that energy leaving.",
    ],
  },
  "class-12/physics/modern-physics/01-photoelectric-effect-and-einstein-s-photoelectric-equation": {
    formulas: [
      "Einstein's equation: KE_max = hν − φ — 400 nm light (3.1 eV) on a 2 eV surface gives KE_max = 1.1 eV and stopping potential 1.1 V.",
      "Threshold: ν₀ = φ/h — 2 eV surface ⇒ ν₀ = 4.8 × 10¹⁴ Hz (λ₀ ≈ 620 nm); below it, NO emission regardless of intensity.",
      "Photon momentum: p = h/λ — a 400 nm photon carries 1.66 × 10⁻²⁷ kg·m/s.",
    ],
    importantConcepts: [
      "One photon, one electron: intensity sets the RATE of emission, frequency sets the KE — the two dials are independent. Example: dim blue light ejects slow-rate fast electrons; bright red ejects none (below threshold).",
      "The V–ν plot is a line of slope h/e: Millikan's photoelectric measurement of that slope gave the first accurate Planck's constant — the effect that made photons physical.",
    ],
    examples: [
      "Example: sodium's φ = 2.28 eV — yellow light (2.1 eV) fails, green light (2.4 eV) works with KE_max = 0.12 eV; the threshold is the experiment's gatekeeper.",
    ],
    universalFacts: [
      "Einstein won the 1921 Nobel Prize for the photoelectric equation, not for relativity — the photon's experimental victory.",
      "Solar panels are photoelectric cells at scale: silicon's φ ≈ 1.1 eV accepts visible photons and exports the surplus as current.",
    ],
    importantStatements: [
      "In the photoelectric effect, light of frequency greater than the threshold ejects electrons with maximum kinetic energy hν − φ, independent of intensity.",
      "The stopping potential measures the maximum kinetic energy of photoelectrons: eV_s = KE_max.",
    ],
  },
  "class-12/physics/modern-physics/06-logic-gates-and-or-not-nand-nor": {
    formulas: [
      "Truth-table identities: A + A·B = A (absorption); A + Ā·B = A + B — Boolean algebra shrinks circuits before fabrication.",
      "NAND constructions: NOT = NAND(A, A); AND = NOT(NAND(A, B)); OR = NAND(NOT A, NOT B) — one primitive builds every gate.",
    ],
    importantConcepts: [
      "Gate behaviours: AND (both 1), OR (either 1), NOT (inverts), NAND (AND then NOT), NOR (OR then NOT), XOR (unequal inputs) — six truth tables, one digital world. Example: XOR is the 'difference detector' — the arithmetic adder's heart.",
      "NAND/NOR universality: any logic function can be built from NAND alone (or NOR alone) — chip fabrication standardises on one gate type. Example: a processor's millions of gates are overwhelmingly NAND variants.",
    ],
    examples: [
      "Example: a safety interlock 'motor runs only if guard closed AND button pressed' — one AND gate implements the safety rule in hardware.",
    ],
    universalFacts: [
      "De Morgan's theorems bridge AND/OR: (A·B)‾ = Ā + Ā... precisely, (A·B)' = A' + B' and (A + B)' = A'·B' — the identity that lets designers flip gate types.",
    ],
    importantStatements: [
      "Logic gates implement Boolean functions in hardware, mapping input combinations to defined outputs.",
      "NAND and NOR are universal gates from which all other logic functions can be constructed.",
    ],
  },
  "class-12/physics/wave-optics-12/03-diffraction-polarization": {
    keyPoints: [
      "Single-slit minima at a sin θ = nλ: a 0.2 mm slit and 600 nm light put the first dark edges at ±0.17° — the central band spans twice that; Brewster's law n = tan i_p polarises at 57° for glass.",
    ],
  },
};

export const ALIASES = {};
