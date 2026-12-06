// Real optional-field content — final patch set: files whose earlier records
// used mismatched keys or omitted fields the audit still flagged.

export const RECORDS = {
  "class-11/mathematics/analytic-geometry/geometry-9-1": {
    importantStatements: [
      "Two lines are perpendicular exactly when the product of their slopes is −1, provided neither is vertical.",
      "The section formula divides a segment internally in a given ratio, and the centroid of a triangle is its special case with ratio 2:1 from each vertex to the opposite side's midpoint.",
      "The area of a triangle with coordinates (x₁,y₁), (x₂,y₂), (x₃,y₃) is half the absolute value of x₁(y₂−y₃) + x₂(y₃−y₁) + x₃(y₁−y₂), and three points are collinear exactly when this vanishes.",
    ],
  },
  "class-11/physics/circular-motion/04-conical-pendulum": {
    examShortTricks: [
      "Two-result trick: T cos θ = mg (vertical) and T sin θ = mv²/r (horizontal) — dividing cancels T and gives tan θ = v²/rg in one line; nearly every conical-pendulum question is this division.",
      "Period shortcut: T = 2π√(l cos θ/g) — remember 'cos in the numerator', the opposite of the simple pendulum's effective length.",
    ],
  },
  "class-11/physics/dispersion/01-dispersive-power-2": {
    importantConcepts: [
      "Dispersion separates white light because refractive index depends on wavelength — n_violet > n_red, so violet bends most and emerges lowest in the spectrum.",
      "Dispersive power ω = (n_V − n_R)/(n − 1) measures spread per unit mean deviation — flint glass (ω ≈ 0.05) disperses about twice as strongly as crown glass (ω ≈ 0.02).",
      "Angular dispersion = (n_V − n_R)A is the actual fan-out; dividing by mean deviation δ_y gives the dimensionless dispersive power.",
    ],
    examples: [
      "Example: crown prism A = 6°, n_V = 1.525, n_R = 1.515 → angular dispersion = 0.010 × 6° = 0.06°; with n_y = 1.52, ω = 0.010/0.52 ≈ 0.019.",
      "Example: an achromatic combination needs ω₁δ₁ + ω₂δ₂ = 0 — crown (small ω, small δ) plus inverted flint (large ω, opposite δ) cancels colour but keeps some net deviation.",
    ],
    examShortTricks: [
      "Compute ω in two moves: numerator (n_V − n_R), denominator (mean n − 1) — never use the prism angle in ω itself.",
      "Spectrum-order memory: 'VIBGYOR from top violet?' — no: violet deviates MOST so it appears at the BOTTOM of the emerging fan; red on top.",
    ],
    importantStatements: [
      "The dispersive power of a prism is the ratio of the angular dispersion of its extreme wavelengths to its mean deviation.",
      "Because refractive index increases as wavelength decreases, violet light deviates more than red in a prism, spreading white light into a spectrum.",
    ],
  },
  "class-11/physics/quantity-of-heat/13-newtons-law-limitations": {
    importantStatements: [
      "Newton's law of cooling holds only for small excess temperatures, where radiation's fourth-power dependence linearises into proportionality to the temperature difference.",
      "For large temperature differences the cooling rate follows Stefan's law, proportional to (T⁴ − T_s⁴), and Newton's linear law fails visibly on the cooling curve.",
    ],
  },
  "class-11/physics/thermal-expansion/02-cubical-superficial-expansion": {
    importantConcepts: [
      "The factor ladder β = 2α and γ = 3α comes from expanding (1 + αΔT)² and (1 + αΔT)³ to first order — geometry, not new physics.",
      "Liquids show only APPARENT expansion in a vessel: γ_real = γ_apparent + γ_vessel — the container's own expansion hides part of the liquid's.",
    ],
    examShortTricks: [
      "Give α, derive β and γ mentally (×2, ×3) — coefficient-conversion questions are free marks.",
      "Liquid-in-container numericals: subtract... add the vessel's γ to the measured apparent value; the direction ('real is bigger') prevents sign errors.",
    ],
  },
  "class-11/physics/thermal-expansion/04-dulong-petit-method": {
    importantConcepts: [
      "The Dulong–Petit method measures a liquid's apparent expansion in a graduated bulb immersed in baths at two temperatures, then adds the bulb's own γ to recover the real expansivity.",
      "Because liquids have no fixed shape, every liquid-expansion measurement is relative to its container — the method's entire design exists to correct for that.",
    ],
    examShortTricks: [
      "Final formula: γ_liquid = γ_measured + γ_bulb — quote the addition explicitly; the correction direction is the examined idea.",
      "Describe the apparatus in one line: U-shaped bulb-and-tube, two constant-temperature baths, level readings — the diagram description earns its own mark.",
    ],
  },
  "class-11/physics/vectors/10-multiplication-of-vectors-scalar-dot-product": {
    importantConcepts: [
      "Two products, two geometries: the dot product (scalar, cos θ) measures ALIGNMENT; the cross product (vector, sin θ) measures PERPENDICULARITY — choosing between them is the first step of any problem.",
      "The dot product's sign classifies the angle instantly: positive acute, zero perpendicular, negative obtuse — no arccos needed for classification questions.",
    ],
    examShortTricks: [
      "Perpendicularity tests are component arithmetic (a·b = 0) — check this before computing any angle; hidden perpendicularity is a favourite MCQ.",
      "For |a+b| given, recover a·b via |a+b|² = |a|² + |b|² + 2a·b — the reverse-use of the expansion.",
    ],
    importantStatements: [
      "The scalar product of two vectors is the product of their magnitudes and the cosine of the angle between them.",
      "The dot product is commutative and distributive, and its square equals the square of the vector's magnitude when taken with itself.",
    ],
  },
  "class-12/english/writing-skills/01-article-writing": {
    importantConcepts: [
      "Reader address: articles speak to a public audience (second person allowed, rhetorical questions welcome) while essays address an examiner — the register difference decides vocabulary and pace.",
      "Evidence hierarchy: statistic > named example > expert quote > general claim — lead with the strongest evidence you have.",
    ],
  },
  "class-12/english/writing-skills/01-essay-writing-argumentative-descriptive-narrative-expository": {
    importantConcepts: [
      "Type detection drives structure: argumentative needs a counterargument paragraph, descriptive needs sensory ordering, narrative needs a turning point, expository needs classification — plan AFTER identifying the type.",
      "Thesis discipline: one sentence, one claim, placed at the end of the introduction — vague theses ('there are many sides') lose the coherence mark.",
    ],
  },
  "class-12/english/writing-skills/02-letter-writing-formal-and-informal": {
    importantConcepts: [
      "The subject line is the formal letter's contract: it announces the request in under ten words and governs the reader's expectation of every paragraph that follows.",
      "Tone calibration: formal letters use no contractions, no idioms, and state facts before requests; informal letters reverse the order and relax both.",
    ],
  },
  "class-12/english/writing-skills/03-email-writing": {
    importantConcepts: [
      "Front-loading: professional readers scan, so the request belongs in the first sentence and the context after it — the reverse of essay logic.",
      "Digital etiquette chain: specific subject → greeting → context → request with deadline → sign-off; each element is skimmable in under three seconds.",
    ],
  },
  "class-12/english/writing-skills/04-report-writing-and-summarisation": {
    importantConcepts: [
      "Objectivity boundary: reports and summaries carry ZERO author opinion — every sentence must be traceable to the source or the event.",
      "The 5-W lead compresses who, what, when, where and why into one sentence; everything after it is elaboration in descending importance (inverted pyramid).",
    ],
  },
  "class-12/english/writing-skills/06-note-making-and-summary": {
    importantConcepts: [
      "Note-making is compression by STRUCTURE: indentation shows hierarchy, abbreviations show economy, and the key translates them — format carries marks independent of content.",
      "The summary is the notes in prose: merge sub-points into sentences, keep the source's order, cut all examples to 'e.g.' — one-third length is the standing rule.",
    ],
    importantStatements: [
      "Notes must carry a title, numbered main points, indented sub-points and a key to all abbreviations used.",
      "A summary is written in the third person, without the note-maker's opinion, in about one-third of the original length.",
    ],
  },
  "class-12/english/writing-skills/07-story-writing": {
    importantConcepts: [
      "Conflict is the engine: a story without a problem (internal or external) is an anecdote — establish the trouble by the third sentence.",
      "The closing line is the reader's last impression: a twist, an irony or a resonant image outperforms a moral spelled out.",
    ],
  },
  "class-12/english/writing-skills/08-speech-and-dialogue-writing": {
    importantConcepts: [
      "Spoken rhythm: speeches use short sentences, direct address and repetition; written prose uses subordination — transcribing essay prose into a speech loses the oral register.",
      "Rhetorical trio for marks: rule of three, one rhetorical question, one direct address — plant all three deliberately.",
    ],
  },
  "class-12/english/writing-skills/09-review-writing-book-and-film": {
    importantConcepts: [
      "Balance is the genre's signature: one strength, one weakness, then a verdict — unqualified praise reads as publicity, not criticism.",
      "Evidence beats adjective: a quoted line or named scene justifies a judgement that ten adjectives cannot.",
    ],
  },
  "class-12/english/writing-skills/10-comprehension-and-paraphrasing": {
    importantConcepts: [
      "Literal vs inferential: literal answers sit in the text; inferential answers require combining two clues — the question words 'suggest/imply/indicate' flag the second kind.",
      "True paraphrase changes BOTH vocabulary and syntax; synonym-swapping inside the original sentence structure is plagiarism-adjacent and scores zero.",
    ],
  },
  "class-12/english/writing-skills/11-grammar-for-writing-sentences-clauses-punctuation": {
    importantConcepts: [
      "Clause detection starts at the finite verb: count finite verbs, then decide which clauses stand alone (independent) and which are introduced by subordinators (dependent).",
      "Punctuation marks logical structure: commas set off non-essential material, semicolons join related independent clauses, colons announce lists or explanations — each mark is a meaning choice.",
    ],
  },
  "class-12/mathematics/differentiation/04-higher-order-derivatives-12": {
    importantConcepts: [
      "The second derivative is curvature: positive bends the graph upward (minima basin), negative downward (maxima dome); a sign CHANGE of y″ marks an inflection point.",
      "Cyclic patterns replace iteration: e^(ax) scales by a each derivative; sin x shifts phase by π/2 each time — recognise the pattern instead of differentiating repeatedly.",
    ],
  },
  "class-12/physics/communication-systems/02-modulation": {
    importantConcepts: [
      "Modulation index μ = A_m/A_c measures how deeply the carrier is modulated; μ ≤ 1 keeps the envelope faithful — over-modulation clips and distorts demodulation.",
      "Sidebands carry the information: AM shifts the message to carrier ± message frequencies, so bandwidth = twice the highest message frequency — spectrum space is the resource being spent.",
    ],
  },
  "class-12/physics/electrostatics/03-electric-potential": {
    importantConcepts: [
      "Potential is work per unit charge against the field — a SCALAR, so potentials from several charges add as numbers while fields add as vectors.",
      "Equipotential surfaces are perpendicular to field lines everywhere, and moving a charge along one costs zero work — geometry and energy agree.",
    ],
  },
  "class-12/physics/electrostatics/04-capacitance": {
    importantConcepts: [
      "Capacitance is pure geometry and material: C = ε₀A/d — nothing about charge or voltage appears; those set how MUCH energy the geometry stores.",
      "The three energy forms ½CV², ½QV, Q²/2C are the same energy written for different constraints — pick by which quantity the source holds fixed.",
    ],
  },
  "class-12/physics/modern-physics-12/01-photoelectric-effect": {
    importantConcepts: [
      "Einstein's photon picture: one photon liberates one electron, hν = φ + KEmax — intensity (photon rate) sets current, frequency (photon energy) sets kinetic energy; the two controls never mix.",
      "The existence of a threshold frequency with ZERO delay even in dim light cannot be explained by wave accumulation of energy — it is the experimental verdict for quantisation.",
    ],
  },
  "class-12/physics/modern-physics-12/06-logic-gates": {
    importantConcepts: [
      "NAND and NOR are universal gates: every Boolean function can be built from either alone — show NOT, AND and OR constructed from NAND to prove the claim.",
      "De Morgan's theorems bridge the gates: (A·B)′ = A′ + B′ and (A+B)′ = A′·B′ — they convert between AND-logic and OR-logic and simplify every circuit analysis.",
    ],
  },
};

export const ALIASES = {
  "class-11/physics/thermal-expansion/02-cubical-and-superficial-expansion": "class-11/physics/thermal-expansion/02-cubical-superficial-expansion",
  "class-11/physics/thermal-expansion/04-dulong-and-petit-method-for-liquid-expansivity": "class-11/physics/thermal-expansion/04-dulong-petit-method",
};
