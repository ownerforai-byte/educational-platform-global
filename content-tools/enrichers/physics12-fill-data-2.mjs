// Physics — empty-tab fill data, part 5: Class 12 — ray optics, wave optics,
// modern physics and communication systems.

export const TOPICS = {
  "c12-mirrors-lenses": {
    exercises: [
      { id: "1", question: "Apply mirror and lens formulae with sign conventions.", steps: ["Mirror: 1/f = 1/u + 1/v; Lens: 1/f = 1/v − 1/u", "Lens maker: 1/f = (n−1)(1/R₁ − 1/R₂)", "Magnification m = −v/u (mirror), v/u (lens)", "Power P = 1/f dioptres"], answer: "Consistent sign conventions turn imaging problems into formula substitutions." },
    ],
    numericals: ["Problem: An object 25 cm from a converging lens of f = 10 cm — find the image position, nature and magnification.", "Problem: A concave mirror forms a real image twice the object size — find the object distance (f = 20 cm)."],
    examNotes: ["Tabulate lens cases (object position vs image) — examiners reward the systematic table."],
    mcs: [
      { question: "A diverging lens always forms an image that is:", options: ["Real, inverted", "Virtual, diminished", "Real, magnified", "Virtual, magnified"], answer: "B", explanation: "Diverging behaviour." },
      { question: "Power of two lenses in contact:", options: ["Subtracts", "Adds", "Multiplies", "Averages"], answer: "B", explanation: "P = P₁ + P₂." },
    ],
    specialNotes: ["For lenses in contact use P = P₁ + P₂; for separated lenses handle images as objects in sequence."],
    importantNotes: ["Mirror/lens formulae with conventions.", "Lens-maker's equation and power."],
    confusion: ["❌ Sign conventions are optional. ✅ They are essential — the same formula needs consistent conventions."],
    practice: ["Solve two lens problems.", "Tabulate image cases."],
    practiceQuestions: ["Question bank: formulae + combinations."],
  },
  "c12-optical-instruments": {
    exercises: [
      { id: "1", question: "Explain the compound microscope and astronomical telescope.", steps: ["Microscope: objective forms a magnified real image; eyepiece magnifies further", "M = (v₀/u₀)(D/u_e); tube length small", "Telescope: large objective collects light; M = f_o/f_e", "Normal adjustment — final image at infinity"], answer: "Both instruments chain two lenses; the telescope's magnification is the focal-length ratio." },
    ],
    numericals: ["Problem: A microscope has an objective of f = 1 cm and eyepiece of f = 5 cm, tube 15 cm. Estimate the magnification.", "Problem: A telescope with f_o = 100 cm, f_e = 5 cm — find the magnification at normal adjustment."],
    examNotes: ["Distinguish magnifying power (angular) from magnification (linear ratio) — conceptual marks."],
    mcs: [
      { question: "Telescope magnification at normal adjustment is:", options: ["f_e/f_o", "f_o/f_e", "f_o·f_e", "f_o − f_e"], answer: "B", explanation: "Angular ratio." },
      { question: "The microscope's objective has:", options: ["Long focal length", "Short focal length", "Infinite f", "No f"], answer: "B", explanation: "Close working distance." },
    ],
    specialNotes: ["Large objective diameters improve RESOLVING power (not magnification) — a favourite conceptual point."],
    importantNotes: ["Microscope: two-stage magnification.", "Telescope: M = f_o/f_e; resolving power ∝ aperture."],
    confusion: ["❌ Bigger magnification always means better telescope. ✅ Resolution depends on aperture — magnification without resolution shows blur."],
    practice: ["Solve one microscope problem.", "Solve one telescope problem."],
    practiceQuestions: ["Question bank: instruments + magnification."],
  },
  "c12-huygens-wavefronts": {
    exercises: [
      { id: "1", question: "State Huygens' principle and explain reflection/refraction by wavefronts.", steps: ["Every wavefront point acts as a secondary source; the envelope forms the new wavefront", "Reflection — wavefront angle preserved (law of reflection)", "Refraction — speed change bends the wavefront: sin i/sin r = v₁/v₂ = n₂₁", "Predicts the laws geometrically"], answer: "Huygens' construction derives reflection and refraction from wavefront geometry." },
    ],
    numericals: ["Conceptual: show via Huygens' construction that sin i/sin r = v₁/v₂."],
    examNotes: ["Draw the wavefront diagram with secondary wavelets — the construction is the mark."],
    mcs: [
      { question: "Wavefronts from a point source are:", options: ["Planar", "Spherical", "Cylindrical", "Linear"], answer: "B", explanation: "Equal-distance surfaces." },
      { question: "Light bends toward the normal entering a denser medium because its speed:", options: ["Rises", "Falls", "Constant", "Doubles"], answer: "B", explanation: "n = c/v." },
    ],
    specialNotes: ["A plane wavefront comes from a distant point source — connect to sunlight."],
    importantNotes: ["Huygens: secondary sources + envelope.", "Refraction from speed change."],
    confusion: ["❌ Wavefronts are light rays. ✅ Rays are perpendiculars to wavefronts — different constructs."],
    practice: ["Draw one Huygens construction.", "Derive Snell's law from it."],
    practiceQuestions: ["Question bank: Huygens + laws."],
  },
  "c12-interference-young": {
    exercises: [
      { id: "1", question: "Explain Young's double-slit interference.", steps: ["Coherent sources — constant phase difference", "Path difference Δ = d sinθ ≈ dy/D", "Bright: Δ = nλ; dark: Δ = (n + ½)λ", "Fringe width β = λD/d — proportional to λ and D, inverse to d"], answer: "Two coherent sources create stable bright/dark fringes with measurable spacing." },
    ],
    numericals: ["Problem: In Young's experiment, d = 0.2 mm, D = 1 m, λ = 600 nm — find the fringe width.", "Problem: The fringe width changes from 2 mm to 3 mm when D increases — find the new distance if the original was 1 m."],
    examNotes: ["Fringe-width proportionality questions are common — state β = λD/d and reason proportionally."],
    mcs: [
      { question: "Fringe width is proportional to:", options: ["d", "λ", "1/D", "d²"], answer: "B", explanation: "β = λD/d." },
      { question: "The central fringe is:", options: ["Dark", "Bright", "Absent", "Coloured for monochromatic light"], answer: "B", explanation: "Zero path difference." },
    ],
    specialNotes: ["Interference needs coherence; two independent bulbs show no stable fringes — explain why."],
    importantNotes: ["Conditions for bright/dark fringes.", "β = λD/d and its proportionality logic."],
    confusion: ["❌ Interference and diffraction are identical. ✅ Interference: superposition of separate waves; diffraction: bending around edges — different geometries."],
    practice: ["Compute one fringe width.", "Explain coherence's necessity."],
    practiceQuestions: ["Question bank: YDSE + fringe width."],
  },
  "c12-diffraction-polarization": {
    exercises: [
      { id: "1", question: "Describe single-slit diffraction and polarisation (Brewster's law).", steps: ["Single slit: minima at a sinθ = nλ; central maximum twice as wide", "Diffraction — wave bending around obstacles comparable to λ", "Polarisation — transverse-wave evidence; only transverse waves polarise", "Brewster: tanθ_p = n — reflected light fully polarised; polaroids transmit one component"], answer: "Diffraction spreads waves through apertures; polarisation selects transverse orientations." },
    ],
    numericals: ["Problem: Light of 500 nm passes a slit of 0.2 mm — find the angular width of the central maximum.", "Problem: Find Brewster's angle for glass (n = 1.5)."],
    examNotes: ["Polarisation proves light's transverse nature — the standard conceptual statement."],
    mcs: [
      { question: "Diffraction is significant when the slit width is:", options: ["Much larger than λ", "Comparable to λ", "Zero", "Independent of λ"], answer: "B", explanation: "Wave bending needs matching scales." },
      { question: "Brewster's angle for n = 1.5 is about:", options: ["33°", "45°", "56°", "60°"], answer: "C", explanation: "tan⁻¹ 1.5." },
    ],
    specialNotes: ["Polaroid sunglasses cut glare from horizontal surfaces (Brewster-reflected light) — a daily-life link."],
    importantNotes: ["Single-slit minima: a sinθ = nλ.", "Brewster: tanθ_p = n."],
    confusion: ["❌ Sound cannot be polarised. ✅ Correct — sound is longitudinal; only transverse waves polarise. (Watch the polarity of the question!)"],
    practice: ["Compute one diffraction angle.", "Compute one Brewster angle."],
    practiceQuestions: ["Question bank: diffraction + polarisation."],
  },
  "c12-photoelectric": {
    exercises: [
      { id: "1", question: "Explain the photoelectric effect and Einstein's equation.", steps: ["Observations — threshold frequency, instantaneous emission, KE independent of intensity", "Einstein: hν = φ + KE_max; φ = hν₀", "Stopping potential eV₀ = KE_max", "Failure of wave theory — particle (photon) explanation"], answer: "Light delivers energy in photons; emission requires ν above the threshold, with excess becoming kinetic energy." },
    ],
    numericals: ["Problem: Light of 400 nm (φ of the metal = 2 eV) — find KE_max and the stopping potential.", "Problem: A metal has ν₀ = 5×10¹⁴ Hz — find its work function in eV."],
    examNotes: ["List the experimental observations FIRST, then show how Einstein's equation explains each — the expected essay structure."],
    mcs: [
      { question: "Photoelectric current depends on:", options: ["Frequency", "Intensity", "Work function", "Stopping potential"], answer: "B", explanation: "More photons, more electrons." },
      { question: "KE_max of photoelectrons depends on:", options: ["Intensity", "Frequency", "Both", "Neither"], answer: "B", explanation: "hν − φ." },
    ],
    specialNotes: ["Increasing intensity raises current but NOT KE_max — the wave theory cannot explain this; photons can."],
    importantNotes: ["Einstein: hν = φ + KE_max.", "Threshold frequency and stopping potential."],
    confusion: ["❌ Brighter light ejects faster electrons. ✅ It ejects MORE electrons; speed depends on frequency."],
    practice: ["Solve one photoelectric problem.", "Argue photon vs wave theory."],
    practiceQuestions: ["Question bank: effect + equation + interpretation."],
  },
  "c12-de-broglie": {
    exercises: [
      { id: "1", question: "Explain de Broglie's matter waves.", steps: ["λ = h/p = h/mv — wave nature of matter", "Derivation from photon momentum p = hν/c = h/λ", "Significance — electron diffraction (Davisson–Germer) confirmed it", "Applications — electron microscope resolution"], answer: "Every particle has an associated wavelength; electron diffraction verified the hypothesis." },
    ],
    numericals: ["Problem: Find the de Broglie wavelength of an electron accelerated through 100 V.", "Problem: Compare λ for an electron and a cricket ball at the same speed — comment on observability."],
    examNotes: ["Matter waves are observable only for tiny masses — the cricket-ball comparison makes the point memorably."],
    mcs: [
      { question: "de Broglie wavelength of a particle at fixed momentum:", options: ["λ = hp", "λ = h/p", "λ = p/h", "λ = p²/h"], answer: "B", explanation: "Inverse momentum." },
      { question: "Matter waves were confirmed by:", options: ["Millikan", "Davisson–Germer electron diffraction", "Newton", "Hubble"], answer: "B", explanation: "Electron diffraction." },
    ],
    specialNotes: ["Accelerated electron: λ = 12.27/√V Å — the handy formula worth remembering."],
    importantNotes: ["λ = h/p; verified by electron diffraction.", "Wave–particle duality spans light and matter."],
    confusion: ["❌ de Broglie waves are electromagnetic. ✅ They are probability/wave-property manifestations of particles — not light."],
    practice: ["Compute two wavelengths.", "Explain the verification experiment."],
    practiceQuestions: ["Question bank: matter waves + duality."],
  },
  "c12-bohr-atom": {
    exercises: [
      { id: "1", question: "State Bohr's postulates and derive the hydrogen spectrum.", steps: ["Postulates — stable orbits, angular momentum mvr = nh/2π, photon emission hν = E₂ − E₁", "r_n ∝ n²; E_n = −13.6/n² eV", "Spectral series — Lyman (UV), Balmer (visible), Paschen (IR)", "Rydberg formula 1/λ = R(1/n₁² − 1/n₂²)"], answer: "Quantised orbits explain hydrogen's discrete spectrum through transition energies." },
    ],
    numericals: ["Problem: Find the wavelength of the Balmer α line (n = 3 → 2).", "Problem: Find the ionisation energy of hydrogen from Bohr's model."],
    examNotes: ["Draw the energy-level diagram with the series marked — the diagram organises any spectral answer."],
    mcs: [
      { question: "The energy of the n-th Bohr orbit is:", options: ["−13.6 n² eV", "−13.6/n² eV", "+13.6/n² eV", "−13.6/n eV"], answer: "B", explanation: "Hydrogen levels." },
      { question: "Balmer series lines end at level:", options: ["n = 1", "n = 2", "n = 3", "n = ∞"], answer: "B", explanation: "Visible transitions." },
    ],
    specialNotes: ["Bohr's model works only for hydrogen-like (one-electron) systems — state the limitation."],
    importantNotes: ["E_n = −13.6/n² eV; radii ∝ n².", "Spectral series and the Rydberg formula."],
    confusion: ["❌ Electrons orbit like planets continuously radiating. ✅ Bohr postulates non-radiating stationary states — radiation only on jumps."],
    practice: ["Compute one spectral line.", "Draw the energy-level diagram."],
    practiceQuestions: ["Question bank: postulates + series."],
  },
  "c12-nucleus-fission-fusion": {
    exercises: [
      { id: "1", question: "Explain nuclear size, binding energy, fission and fusion.", steps: ["R = R₀A^(1/3); constant nuclear density", "BE/nucleon curve — peak at Fe-56; stability driver", "Fission — heavy split (U-235, chain reaction, reactors)", "Fusion — light merge (D–T, stellar energy, high temperature needed)"], answer: "Nuclear energy releases when products climb toward the binding-energy peak — fission from above, fusion from below." },
    ],
    numericals: ["Problem: A mass defect of 0.3 u in a reaction — find the energy released in MeV and joules.", "Problem: Explain the role of moderators and control rods in a reactor."],
    examNotes: ["The BE/nucleon curve is the unifying diagram — draw it in every fission/fusion answer."],
    mcs: [
      { question: "Binding energy per nucleon is maximum near:", options: ["H-2", "Fe-56", "U-235", "He-4"], answer: "B", explanation: "Stability peak." },
      { question: "Control rods in reactors absorb:", options: ["Neutrons", "Protons", "Gamma rays", "Heat"], answer: "A", explanation: "Rate regulation." },
    ],
    specialNotes: ["Critical mass and moderators (slowing neutrons) are reactor essentials — one line each."],
    importantNotes: ["BE curve: fission (heavy→mid), fusion (light→mid).", "Reactor components: fuel, moderator, control rods, coolant."],
    confusion: ["❌ Fusion is easier than fission. ✅ Fusion needs enormous temperatures to overcome Coulomb repulsion; fission needs only a neutron."],
    practice: ["Compute one mass-defect energy.", "Explain reactor control."],
    practiceQuestions: ["Question bank: nucleus + fission/fusion."],
  },
  "c12-semiconductors-devices": {
    exercises: [
      { id: "1", question: "Explain p–n junction diodes and transistors.", steps: ["Junction formation — depletion region, barrier potential (~0.7 V Si)", "Forward bias — barrier lowers, current flows; reverse — barrier rises, tiny leakage", "Diode as rectifier — half-wave and full-wave with transformer", "Transistor — emitter, base, collector; amplifier and switch action"], answer: "The p–n junction's one-way conduction underlies rectifiers; transistors amplify and switch." },
    ],
    numericals: ["Problem: Sketch the diode's I–V characteristic and mark the barrier potential.", "Problem: Explain full-wave rectification with a centre-tapped transformer."],
    examNotes: ["Draw the depletion region and barrier diagram — it anchors all junction explanations."],
    mcs: [
      { question: "The barrier potential of a silicon diode is about:", options: ["0.3 V", "0.7 V", "1.5 V", "5 V"], answer: "B", explanation: "Si junction voltage." },
      { question: "A transistor has:", options: ["Two terminals", "Three terminals", "Four terminals", "One terminal"], answer: "B", explanation: "E, B, C." },
    ],
    specialNotes: ["LEDs, solar cells and photodiodes are junction devices operating in different modes — one line each for depth."],
    importantNotes: ["Junction: depletion region, bias behaviour.", "Rectification and transistor action."],
    confusion: ["❌ Diodes conduct in both directions weakly. ✅ Reverse bias conducts only negligible leakage until breakdown."],
    practice: ["Draw the diode characteristic.", "Explain one rectifier circuit."],
    practiceQuestions: ["Question bank: junction + devices."],
  },
  "c12-logic-gates": {
    exercises: [
      { id: "1", question: "Describe logic gates and build truth tables.", steps: ["Basic gates — AND, OR, NOT", "Derived — NAND, NOR (universal), XOR", "Truth tables for two inputs", "Boolean symbols and combinations"], answer: "Gates implement Boolean logic; NAND and NOR alone can build any circuit." },
    ],
    numericals: ["Problem: Write the truth table for a NAND gate and show how to build NOT from NAND.", "Problem: Two switches in series control a lamp — which gate models it?"],
    examNotes: ["Truth tables must be complete (all 2ⁿ rows) — partial tables lose marks."],
    mcs: [
      { question: "The output of an AND gate is 1 only when:", options: ["Any input is 1", "All inputs are 1", "All inputs are 0", "Inputs differ"], answer: "B", explanation: "Logical product." },
      { question: "NAND output is 0 only when:", options: ["Any input 0", "All inputs 1", "All inputs 0", "Never"], answer: "B", explanation: "Inverted AND." },
    ],
    specialNotes: ["Series switches = AND; parallel = OR — the circuit analogies make gates intuitive."],
    importantNotes: ["Basic and derived gates with truth tables.", "NAND/NOR universality."],
    confusion: ["❌ XOR and OR are the same. ✅ XOR excludes the both-1 case — its output is 0 when inputs match."],
    practice: ["Write four truth tables.", "Build NOT from NAND."],
    practiceQuestions: ["Question bank: gates + tables."],
  },
  "c12-communication-elements": {
    exercises: [
      { id: "1", question: "Describe the elements of a communication system.", steps: ["Transmitter — modulation, amplification", "Channel — free space, cable, fibre; noise enters here", "Receiver — demodulation, recovery", "Modulation need — antenna size ∝ λ, multiplexing, reduced attenuation"], answer: "A communication chain moves signals from transmitter through channel to receiver, with modulation enabling transmission." },
    ],
    numericals: ["Conceptual: why can't a 1 kHz audio signal be radiated directly from an antenna? Compute the needed antenna size (λ = c/f)."],
    examNotes: ["The modulation-need argument (antenna size, multiplexing, noise) has three standard reasons — list all three."],
    mcs: [
      { question: "Modulation is done because audio frequencies have:", options: ["Too high power", "Large wavelength/practical limits", "Too much bandwidth", "No information"], answer: "B", explanation: "Impractical antennas." },
      { question: "The communication channel carries:", options: ["Only voice", "The modulated signal", "Only power", "Nothing"], answer: "B", explanation: "Transmission medium." },
    ],
    specialNotes: ["Ground wave, sky wave and space wave — the three propagation modes with frequency ranges."],
    importantNotes: ["Transmitter–channel–receiver chain.", "Reasons for modulation."],
    confusion: ["❌ Higher carrier frequency wastes bandwidth. ✅ Higher carriers allow WIDER bandwidths — more channels."],
    practice: ["Draw the communication block diagram.", "List three modulation reasons."],
    practiceQuestions: ["Question bank: elements + modulation needs."],
  },
  "c12-modulation-propagation": {
    exercises: [
      { id: "1", question: "Explain AM and FM modulation and wave propagation modes.", steps: ["AM — carrier amplitude varies with signal; simple, noise-prone; bandwidth 2f_m", "FM — carrier frequency varies; better noise immunity; wider bandwidth", "Propagation — ground wave (MW), sky wave (ionospheric HF), space wave (VHF line-of-sight)", "Range relations for each mode"], answer: "Modulation embeds information on carriers; propagation mode depends on frequency." },
    ],
    numericals: ["Problem: A carrier 1000 kHz is amplitude-modulated by 5 kHz. Find the side frequencies and bandwidth.", "Problem: Compute the line-of-sight range for a 100 m transmitting tower (earth radius 6400 km)."],
    examNotes: ["AM sidebands at f_c ± f_m — the frequency-domain picture earns marks."],
    mcs: [
      { question: "FM is preferred for music because:", options: ["Cheaper", "Less noise distortion", "Narrower band", "Lower frequency"], answer: "B", explanation: "Amplitude noise ignored." },
      { question: "Sky-wave propagation uses:", options: ["Ground", "Ionosphere reflection", "Satellites", "Cables"], answer: "B", explanation: "HF reflection." },
    ],
    specialNotes: ["Line-of-sight range d = √(2Rh) — the TV-tower formula; memorise it."],
    importantNotes: ["AM vs FM characteristics.", "Three propagation modes and their ranges."],
    confusion: ["❌ AM carries no information in frequency. ✅ Correct — amplitude varies; in FM the frequency varies. Keep the carriers straight."],
    practice: ["Compute one AM bandwidth.", "Compute one line-of-sight range."],
    practiceQuestions: ["Question bank: modulation + propagation."],
  },
};
