// Class 6 — Layer 3 enrichment, part 12: mathematics-6 basic-geometry (6) + area-perimeter (4)
export default {
  "mathematics-6/basic-geometry/points-lines-line-segments-rays": {
    confusion: [
      "Students treat a line and a segment as the same — a segment has two endpoints and a length; a line runs forever both ways and has no length to measure.",
      "Rays are named in the wrong order: ray PQ starts at P and passes through Q — the first letter is always the endpoint.",
    ],
    practice: [
      "Draw and label: a point A, a line l, segment AB of 5 cm, ray PQ — using correct symbols (arrows for lines/rays).",
      "Mark three collinear points and three non-collinear points; draw the lines each set determines.",
    ],
    practiceQuestions: [
      "Q: How many lines pass through two fixed points? A: Exactly one — two points determine one line.",
      "Q: What is the difference between segment AB and ray AB? A: Segment AB is measurable with two endpoints; ray AB starts at A and runs forever through B.",
    ],
    exercises: [
      "Name each figure from a diagram: line, ray or segment — with correct notation.",
      "Count the segments in a triangle and in a square (3 and 4 sides plus diagonals for squares).",
    ],
    formulas: [
      "Notation: line AB ↔ (arrows both ends); segment AB (endpoints); ray AB → (one arrow).",
      "Two points determine exactly one line; three non-collinear points determine a triangle.",
    ],
    universalFacts: [
      "Point, line and plane are geometry's undefined terms — everything else is defined from them.",
      "A ray models a torch beam; a segment models a ruler edge; a line models an endless rail.",
      "Two distinct lines meet in at most one point — or never (parallel).",
    ],
    examples: [
      "Chalk mark from peg A to peg B = segment AB; laser beam from a torch = ray.",
      "Three pegs not in a row (non-collinear) fix one triangle; three in a row are collinear.",
    ],
    examShortTricks: [
      "Check arrows: two arrows = line, one arrow = ray, none = segment.",
      "In ray names, read the FIRST letter as the starting point — always.",
    ],
    importantStatements: [
      "Two points fix one line; three collinear points fix none extra.",
      "A segment you can measure; a line you cannot.",
    ],
    importantNotes: [
      "Always draw the arrowheads when sketching lines and rays — missing arrows change the figure's meaning.",
    ],
    importantConcepts: [
      "Collinear points: points on one straight line.",
      "Endpoint: where a segment or ray begins/ends.",
    ],
    importantTasks: [
      "Geometry scavenger hunt: photograph or sketch one real example each of point, segment, ray and line.",
    ],
    specialNotes: [
      "Segment length is written AB = 5 cm; the figure itself is written with a bar over AB — notation matters in exams.",
    ],
    examNotes: [
      "Naming questions lose marks for missing symbols — practise the over-line and arrow notations.",
    ],
    mcs: [
      {
        question: "How many lines pass through two distinct points?",
        options: ["0", "1", "2", "many"],
        answer: "B",
        explanation: "Two points determine exactly one line.",
      },
      {
        question: "In ray PQ, the endpoint is:",
        options: ["P", "Q", "both", "neither"],
        answer: "A",
        explanation: "The first letter names the ray's start.",
      },
      {
        question: "Which figure has a measurable length?",
        options: ["line", "ray", "segment", "plane"],
        answer: "C",
        explanation: "Only segments have two endpoints to measure between.",
      },
    ],
  },

  "mathematics-6/basic-geometry/angles-acute-obtuse-right": {
    confusion: [
      "Students read the protractor's wrong scale — read the scale that starts at 0 on the arm you aligned.",
      "Complementary and supplementary swap: complementary sums to 90°, supplementary to 180°.",
    ],
    practice: [
      "Measure eight angles with a protractor; classify each as acute/right/obtuse/straight/reflex.",
      "Find complements and supplements of: 30°, 45°, 70°, 110°.",
    ],
    practiceQuestions: [
      "Q: Complement of 30°? A: 60° (30 + 60 = 90).",
      "Q: What angle does a clock show at 3:00? A: 90° — a right angle between hour and minute hands.",
    ],
    exercises: [
      "Draw a 65° angle and a 120° angle; label vertex and arms.",
      "Two angles are supplementary; one is 110°. Find the other.",
    ],
    formulas: [
      "Classification: acute < 90°; right = 90°; 90° < obtuse < 180°; straight = 180°; reflex > 180°.",
      "Complementary pair: a + b = 90°; supplementary pair: a + b = 180°.",
      "Vertically opposite angles (X crossing) are equal.",
    ],
    universalFacts: [
      "A full turn is 360°; a half turn 180°; a quarter turn 90°.",
      "Clock angles: each hour mark is 30° apart (360 ÷ 12).",
      "The protractor's centre dot must sit exactly on the angle's vertex.",
    ],
    examples: [
      "Clock at 6:00 → straight angle 180°; at 4:00 → 120° (4 × 30).",
      "Scissors opening shows acute then obtuse as blades widen.",
    ],
    examShortTricks: [
      "Confirm the scale: the one starting at 0 on your aligned arm — not the bigger number.",
      "Clock-angle questions: count hour marks × 30°.",
    ],
    importantStatements: [
      "An angle is an opening, not a shape.",
      "Complement to 90, supplement to 180.",
    ],
    importantNotes: [
      "Estimate before measuring (acute? obtuse?) — a 130° reading labelled acute signals a scale error.",
    ],
    importantConcepts: [
      "Vertex: the shared endpoint where the two arms meet.",
      "Vertically opposite angles: equal angles across an X intersection.",
    ],
    importantTasks: [
      "Angle hunt: find and estimate five angles at home (door, laptop, scissors) and verify with a protractor.",
    ],
    specialNotes: [
      "Reflex angles (180–360°) are measured by going the long way round or by 360 − acute reading.",
    ],
    examNotes: [
      "Construction questions are marked on accurate vertex placement and labelling — not just the number.",
    ],
    mcs: [
      {
        question: "The complement of 30° is:",
        options: ["150°", "60°", "90°", "30°"],
        answer: "B",
        explanation: "90 − 30 = 60.",
      },
      {
        question: "Clock at 3:00 shows:",
        options: ["30°", "60°", "90°", "180°"],
        answer: "C",
        explanation: "Three hour-marks × 30° = 90°.",
      },
      {
        question: "An angle of 120° is:",
        options: ["acute", "right", "obtuse", "reflex"],
        answer: "C",
        explanation: "Between 90° and 180° — obtuse.",
      },
    ],
  },

  "mathematics-6/basic-geometry/triangle-types-and-properties": {
    confusion: [
      "Students assume any three lengths make a triangle — 2, 3, 7 fails because 2 + 3 < 7 (triangle inequality).",
      "The angle sum is misapplied to exterior angles — interior angles total 180°; each exterior angle equals the two opposite interiors.",
    ],
    practice: [
      "Test five side-length triples with the inequality; construct the valid ones.",
      "Find the third angle given two (65°, 45° → 70°); find an exterior angle given two opposite interiors.",
    ],
    practiceQuestions: [
      "Q: Two angles are 65° and 45°. Third angle? A: 180 − 110 = 70°.",
      "Q: Can sides 2 cm, 3 cm, 7 cm form a triangle? A: No — 2 + 3 = 5 < 7 violates the inequality.",
    ],
    exercises: [
      "Classify by sides: sides 5, 5, 5; 6, 6, 8; 4, 5, 6.",
      "A right triangle has angles 90° and 35° — find the third and name the triangle type.",
    ],
    formulas: [
      "Angle sum: ∠A + ∠B + ∠C = 180°.",
      "Exterior angle = sum of the two opposite interior angles.",
      "Triangle inequality: each side < sum of the other two.",
      "Side classification: equilateral (3 equal), isosceles (2 equal), scalene (none).",
    ],
    universalFacts: [
      "The 3-4-5 right triangle is the mason's right-angle check on building sites.",
      "An equilateral triangle's every angle is 60°.",
      "Tearing a paper triangle's corners and joining them on a line shows the 180° sum physically.",
    ],
    examples: [
      "Right triangle legs 3 and 4 → hypotenuse 5 (the classic set).",
      "Exterior angle at C = ∠A + ∠B = 65 + 45 = 110°.",
    ],
    examShortTricks: [
      "For third-angle questions, add the two givens and subtract from 180 — one line.",
      "Inequality check: the LONGEST side must be less than the sum of the other two — test only that pair.",
    ],
    importantStatements: [
      "Three angles of every triangle owe 180°.",
      "The longest side must lose to the sum of its rivals — or no triangle exists.",
    ],
    importantNotes: [
      "Classify triangles twice when asked (by sides AND by angles) — combined naming earns full marks.",
    ],
    importantConcepts: [
      "Angle sum property: interior angles total 180°.",
      "Triangle inequality: the existence test for three side lengths.",
    ],
    importantTasks: [
      "Measure three triangles from your textbook diagrams; verify each angle sum with your protractor.",
    ],
    specialNotes: [
      "Isosceles triangles have equal base angles — knowing this halves the algebra in many questions.",
    ],
    examNotes: [
      "Show the inequality test for existence questions — the comparison line is the marked step.",
    ],
    mcs: [
      {
        question: "The third angle for 65° and 45° is:",
        options: ["80°", "70°", "60°", "75°"],
        answer: "B",
        explanation: "180 − 110 = 70°.",
      },
      {
        question: "Sides 2, 3, 7:",
        options: ["form a triangle", "do not form a triangle", "form a right triangle", "form two triangles"],
        answer: "B",
        explanation: "2 + 3 = 5 < 7 — inequality fails.",
      },
      {
        question: "Every angle of an equilateral triangle is:",
        options: ["30°", "45°", "60°", "90°"],
        answer: "C",
        explanation: "180 ÷ 3 = 60°.",
      },
    ],
  },

  "mathematics-6/basic-geometry/quadrilaterals-square-rectangle-rhombus": {
    confusion: [
      "Students think a square is not a rectangle — every square IS a rectangle (four right angles) with the extra equal-sides condition.",
      "Diagonal properties swap: rectangles have equal diagonals; rhombuses have perpendicular diagonals — only the square has both.",
    ],
    practice: [
      "Draw square, rectangle, rhombus, parallelogram; mark equal sides, equal angles and draw both diagonals in each.",
      "Complete a property table (rows: shapes; columns: equal sides, right angles, equal diagonals, perpendicular diagonals).",
    ],
    practiceQuestions: [
      "Q: Sum of interior angles of any quadrilateral? A: 360°.",
      "Q: Which quadrilateral has perpendicular but unequal diagonals? A: Rhombus.",
    ],
    exercises: [
      "Three angles of a quadrilateral are 90°, 85°, 100° — find the fourth.",
      "Name all quadrilateral types that are parallelograms.",
    ],
    formulas: [
      "Interior angle sum: (n − 2) × 180° → quadrilateral: 360°.",
      "Family logic: square ⊂ rectangle ⊂ parallelogram; square ⊂ rhombus ⊂ parallelogram.",
    ],
    universalFacts: [
      "A gate pushed sideways becomes a parallelogram — the diagonal brace restores the rectangle.",
      "Trapezium (UK/Nepal usage): exactly one pair of parallel sides.",
      "Kite: two pairs of adjacent equal sides, diagonals perpendicular.",
    ],
    examples: [
      "Rectangle 8 × 5: opposite sides equal, diagonals equal (≈ 9.43) but not perpendicular.",
      "Rhombus side 5 with one diagonal 6: diagonals bisect at right angles.",
    ],
    examShortTricks: [
      "Property-table thinking: list the four property columns for every shape question.",
      "For fourth-angle questions, add the three givens and subtract from 360.",
    ],
    importantStatements: [
      "A square is a rectangle with a bonus — equal sides.",
      "Quadrilateral angles always pay 360°.",
    ],
    importantNotes: [
      "Venn-diagram the family (parallelogram → rectangle/rhombus → square) — inclusion questions test exactly this.",
    ],
    importantConcepts: [
      "Diagonal: a segment joining two non-adjacent vertices.",
      "Inclusion: a special case belonging to a broader family.",
    ],
    importantTasks: [
      "Find five quadrilateral shapes around you and classify each with one property as evidence.",
    ],
    specialNotes: [
      "A parallelogram's consecutive angles are supplementary (sum 180°) — a frequent hidden question.",
    ],
    examNotes: [
      "'True/False: every rectangle is a square' type questions test inclusion direction — rectangles include squares, not the reverse.",
    ],
    mcs: [
      {
        question: "Interior angles of a quadrilateral sum to:",
        options: ["180°", "270°", "360°", "540°"],
        answer: "C",
        explanation: "(4 − 2) × 180 = 360°.",
      },
      {
        question: "Which shape has perpendicular diagonals but unequal sides' diagonals?",
        options: ["rectangle", "rhombus", "trapezium", "kite with equal diagonals"],
        answer: "B",
        explanation: "Rhombus diagonals are perpendicular, not equal.",
      },
      {
        question: "Every square is a:",
        options: ["trapezium only", "rectangle and rhombus", "kite only", "none"],
        answer: "B",
        explanation: "A square satisfies both families' conditions.",
      },
    ],
  },

  "mathematics-6/basic-geometry/parallel-and-perpendicular-lines": {
    confusion: [
      "Students call any non-crossing lines parallel — parallel lines must also be equidistant and coplanar; the test is the transversal's equal angles.",
      "Corresponding (F) and alternate (Z) angles are memorised without the shapes — sketch the F and Z on the diagram to pick equal pairs.",
    ],
    practice: [
      "Draw two parallels with a transversal; label all eight angles and mark the equal pairs (F, Z, C shapes).",
      "Use the 3-4-5 method to check whether a book corner is a true right angle.",
    ],
    practiceQuestions: [
      "Q: A transversal makes one angle 65°. Find its corresponding angle. A: 65° — corresponding (F) angles are equal.",
      "Q: Co-interior angles sum to? A: 180° (the C shape).",
    ],
    exercises: [
      "Given one angle 110° on parallel lines with a transversal, find all seven others with reasons.",
      "Draw AB ⊥ CD and AB ∥ EF; state each symbol.",
    ],
    formulas: [
      "Transversal rules: corresponding (F) equal; alternate (Z) equal; co-interior (C) sum to 180°.",
      "Perpendicular symbol: ⊥; parallel symbol: ∥.",
    ],
    universalFacts: [
      "Railway tracks and notebook rules are the standard parallel models.",
      "The 3-4-5 triangle checks right angles on building sites without a protractor.",
      "A transversal across parallels creates four equal acute and four equal obtuse angles.",
    ],
    examples: [
      "One angle 110° → its vertically opposite is 110°, corresponding is 110°, co-interior partner is 70°.",
      "Set-square between wall and floor confirms perpendicularity at 90°.",
    ],
    examShortTricks: [
      "Sketch F, Z and C shapes directly on the diagram — the shape names the angle relation.",
      "Co-interior pairs always sum to 180 — if one is 110, the partner is 70 instantly.",
    ],
    importantStatements: [
      "Parallel lines never meet; a transversal proves it with equal angles.",
      "⊥ means 90° exactly; ∥ means never meeting.",
    ],
    importantNotes: [
      "Reasons matter in angle-finding answers — name the rule (corresponding/alternate/co-interior) beside each value.",
    ],
    importantConcepts: [
      "Transversal: a line cutting two or more lines.",
      "Co-interior angles: same-side interior pair summing to 180°.",
    ],
    importantTasks: [
      "Spot five parallel and two perpendicular pairs in your classroom; justify with the angle test.",
    ],
    specialNotes: [
      "Perpendicularity implies the lines meet — perpendicular lines are never parallel.",
    ],
    examNotes: [
      "Angle-chasing answers need the reason word with each number — bare numbers lose the reasoning mark.",
    ],
    mcs: [
      {
        question: "Corresponding angles (F shape) are:",
        options: ["supplementary", "equal", "complementary", "vertical"],
        answer: "B",
        explanation: "F-shaped pairs are equal.",
      },
      {
        question: "Co-interior angles sum to:",
        options: ["90°", "180°", "360°", "equal values"],
        answer: "B",
        explanation: "C-shaped same-side interior pair: 180°.",
      },
      {
        question: "3-4-5 checks:",
        options: ["parallel lines", "a right angle", "an acute angle", "a circle"],
        answer: "B",
        explanation: "Legs 3 and 4 with gap 5 prove 90°.",
      },
    ],
  },

  "mathematics-6/basic-geometry/circle-basics": {
    confusion: [
      "Students square the diameter in area questions: A = πr² needs the RADIUS — halve the diameter first (d = 14 → r = 7).",
      "Chord and radius mix: every radius is a chord, but only the diameter (through the centre) is the longest chord.",
    ],
    practice: [
      "Draw a circle with compasses (r = 4 cm); label centre, radius, diameter, one chord, one arc and a sector.",
      "Compute circumference and area for r = 7, 10, 14, 21 — using 22/7 where it helps.",
    ],
    practiceQuestions: [
      "Q: Circumference for r = 7 cm? A: 2 × 22/7 × 7 = 44 cm.",
      "Q: Area for d = 14 cm? A: r = 7 → A = 22/7 × 49 = 154 cm².",
    ],
    exercises: [
      "Find the circumference of a wheel of diameter 70 cm.",
      "A semi-circle of r = 7 cm: find its area and perimeter (πr + 2r).",
    ],
    formulas: [
      "Circumference: C = 2πr = πd.",
      "Area: A = πr².",
      "Semi-circle: area = ½πr²; perimeter = πr + 2r (curved + straight edge).",
      "π ≈ 22/7 (use when r is a multiple of 7) or 3.14.",
    ],
    universalFacts: [
      "The wheel is humanity's circle application — every rotation covers one circumference.",
      "π is irrational: its digits never repeat or end (3.14159265...).",
      "All radii of a circle are equal — that single fact defines the shape.",
    ],
    examples: [
      "Wheel d = 70 cm → C = 22/7 × 70 = 220 cm per revolution.",
      "Round rangoli r = 2.1 m → A = 22/7 × 2.1 × 2.1 ≈ 13.86 m².",
    ],
    examShortTricks: [
      "Circle r in the formula before touching numbers — the d-to-r slip is the classic mark-loser.",
      "Choose 22/7 when r is a multiple of 7 (7, 14, 21, 2.1...); else 3.14.",
    ],
    importantStatements: [
      "Area is π r squared — radius first, always.",
      "The diameter is the longest chord because it owns the centre.",
    ],
    importantNotes: [
      "State units twice: circumference in cm, area in cm² — unit confusion is a silent mark-loser.",
    ],
    importantConcepts: [
      "Circumference: the distance around the circle.",
      "Sector: the pizza-slice region between two radii and an arc.",
    ],
    importantTasks: [
      "Measure three round objects at home (plate, lid, bangle), compute circumference from diameter and compare with string.",
    ],
    specialNotes: [
      "Twice the radius rolls one circumference — a wheel of r = 35 cm travels 220 cm per turn.",
    ],
    examNotes: [
      "Area questions with a diameter must show the halving step — skipping it forfeits the method mark.",
    ],
    mcs: [
      {
        question: "Circumference of r = 7 cm is:",
        options: ["14 cm", "44 cm", "154 cm", "22 cm"],
        answer: "B",
        explanation: "2 × 22/7 × 7 = 44 cm.",
      },
      {
        question: "Area for d = 14 cm is:",
        options: ["44 cm²", "154 cm²", "616 cm²", "88 cm²"],
        answer: "B",
        explanation: "r = 7 → 22/7 × 49 = 154 cm².",
      },
      {
        question: "The longest chord of a circle is:",
        options: ["any chord", "the radius", "the diameter", "the arc"],
        answer: "C",
        explanation: "The diameter passes through the centre — longest possible.",
      },
    ],
  },

  "mathematics-6/area-perimeter/perimeter-of-triangles-and-quadrilaterals": {
    confusion: [
      "Students add a compound L-shape's inner edges — perimeter counts ONLY outer sides.",
      "Perimeter and area swap: fencing is perimeter (m), tiling is area (m²) — the unit letter tells you which.",
    ],
    practice: [
      "Find perimeters of: rectangle 12 × 8 (with a 1 m gate), square side 9, triangle 6-8-10, and an L-shape with all sides given.",
      "Compute fencing cost: Rs 90 per metre for a 25 × 15 m field with a 2 m gate.",
    ],
    practiceQuestions: [
      "Q: Perimeter of a 12 × 8 garden with a 1 m gate? A: 2(12+8) − 1 = 39 m.",
      "Q: Square of side 9 m — fencing cost at Rs 90/m? A: P = 36 m → Rs 3,240.",
    ],
    exercises: [
      "Find the perimeter of a triangle with sides 7 cm, 9 cm, 12 cm.",
      "A rectangular park 60 × 40 m has a path along its boundary 1 m wide — find the outer perimeter.",
    ],
    formulas: [
      "Rectangle: P = 2(l + b); Square: P = 4s; Triangle: P = a + b + c.",
      "Gates/doors: subtract their width from the fencing total.",
    ],
    universalFacts: [
      "Perimeter is a length — always in single units (m, cm), never squared.",
      "A farmer buys fencing by perimeter and fertiliser by area — the two real-world triggers.",
      "Irregular figures: list every outer side; a sketch with lengths prevents omissions.",
    ],
    examples: [
      "Field 25 × 15 with 2 m gate: 2(25+15) − 2 = 78 m of fence.",
      "L-shape: trace the boundary pencil-path once and sum each traced edge.",
    ],
    examShortTricks: [
      "Say 'walk the boundary' — your finger's path length IS the perimeter.",
      "Subtract gates once; subtracting twice is a common double-error.",
    ],
    importantStatements: [
      "Perimeter is the boundary walk, measured in plain units.",
      "Gates are holes in the bill.",
    ],
    importantNotes: [
      "In cost problems, multiply AFTER finding the perimeter — order errors (per metre vs per m²) change everything.",
    ],
    importantConcepts: [
      "Boundary length: the total outer distance around a figure.",
      "Cost application: perimeter × rate per metre.",
    ],
    importantTasks: [
      "Price the fencing of your imagined school garden: choose dimensions, subtract a gate, compute the bill.",
    ],
    specialNotes: [
      "Same perimeter can hide different areas (12×3 vs 8×6 = 36 vs 48) — perimeter does not fix area.",
    ],
    examNotes: [
      "Word problems expect the formula line, the substitution and the unit — all three carry marks.",
    ],
    mcs: [
      {
        question: "Fencing for a 12 × 8 garden with a 1 m gate:",
        options: ["40 m", "39 m", "38 m", "41 m"],
        answer: "B",
        explanation: "2(20) − 1 = 39 m.",
      },
      {
        question: "Perimeter of a 9 m square yard:",
        options: ["81 m", "36 m", "18 m", "27 m"],
        answer: "B",
        explanation: "4 × 9 = 36 m.",
      },
      {
        question: "Fencing cost for 36 m at Rs 90/m:",
        options: ["Rs 3,240", "Rs 3,240 m²", "Rs 324", "Rs 360"],
        answer: "A",
        explanation: "36 × 90 = Rs 3,240 (plain units).",
      },
    ],
  },

  "mathematics-6/area-perimeter/area-of-rectangles-and-triangles": {
    confusion: [
      "Triangle area forgets the half: A = ½ × b × h — dropping ½ doubles the answer.",
      "The height must meet the base at right angles — a slanted side is NOT the height.",
    ],
    practice: [
      "Compute areas: rooms 8×6 and 12×9; triangles (b 10, h 6), (b 14, h 9), (b 7, h 12).",
      "Painting cost: wall 10 × 4 m at Rs 150/m²; carpeting 5 × 4 m at Rs 350/m².",
    ],
    practiceQuestions: [
      "Q: Area of triangle b = 10, h = 6? A: ½ × 10 × 6 = 30 cm².",
      "Q: Room 8 × 6 m carpet cost at Rs 350/m²? A: A = 48 m² → Rs 16,800.",
    ],
    exercises: [
      "A wall 10 × 4 m is painted at Rs 150/m² — find the cost.",
      "Find the missing height: triangle area 42 cm² with base 12 cm.",
    ],
    formulas: [
      "Rectangle: A = l × b; Square: A = s².",
      "Triangle: A = ½ × base × height (height ⊥ base).",
      "Reverse triangle: h = 2A ÷ b; b = 2A ÷ h.",
    ],
    universalFacts: [
      "A rectangle's diagonal cuts it into two equal triangles — the ½ in the formula's origin.",
      "Area is in square units (cm², m²); two figures of equal perimeter can differ in area.",
      "Cost = area × rate per square unit — the standard application chain.",
    ],
    examples: [
      "Triangle on base 10, height 6 → 30 cm²; the rectangle 10 × 6 would be 60 — the triangle is exactly half.",
      "Missing height: A = 42, b = 12 → h = 2 × 42 ÷ 12 = 7 cm.",
    ],
    examShortTricks: [
      "For triangles, write the ½ FIRST — it is the dropped term in most scripts.",
      "Reverse questions: double the area before dividing by the known side.",
    ],
    importantStatements: [
      "A triangle is half its surrounding rectangle.",
      "Height means perpendicular, not the slanted side.",
    ],
    importantNotes: [
      "Any side may serve as the base if the height to it is known — flexibility wins harder questions.",
    ],
    importantConcepts: [
      "Base-height pair: a side and its perpendicular height.",
      "Cost application: area × rate per square unit.",
    ],
    importantTasks: [
      "Measure your study table and one triangular bookmark/ramp; compute both areas.",
    ],
    specialNotes: [
      "Square area s² grows fast: side 7 → 49; side 8 → 64 — useful estimation check.",
    ],
    examNotes: [
      "Show the ½ substitution line in triangle work — the missing half is where marks leak.",
    ],
    mcs: [
      {
        question: "Triangle area (b = 10, h = 6):",
        options: ["60 cm²", "30 cm²", "16 cm²", "32 cm²"],
        answer: "B",
        explanation: "½ × 10 × 6 = 30 cm².",
      },
      {
        question: "Carpeting 5 × 4 m at Rs 350/m² costs:",
        options: ["Rs 7,000", "Rs 1,620", "Rs 700", "Rs 3,500"],
        answer: "A",
        explanation: "20 m² × 350 = Rs 7,000.",
      },
      {
        question: "Triangle A = 42, b = 12 → h =",
        options: ["3.5 cm", "7 cm", "14 cm", "6 cm"],
        answer: "B",
        explanation: "h = 2A/b = 84/12 = 7 cm.",
      },
    ],
  },

  "mathematics-6/area-perimeter/area-of-circles": {
    confusion: [
      "Students compute πd² instead of πr² — halve the diameter before squaring (d = 14 → r = 7).",
      "Semi-circle perimeter omits the straight edge: it is πr + 2r, not just πr.",
    ],
    practice: [
      "Compute areas: r = 7, 10, 14, 21, 2.1 m — choose 22/7 or 3.14 wisely.",
      "Semi-circle r = 7: area and perimeter; quarter-circle r = 14: area.",
    ],
    practiceQuestions: [
      "Q: Area for r = 10 cm? A: 3.14 × 100 = 314 cm².",
      "Q: Semi-circle r = 7 — perimeter? A: πr + 2r = 22 + 14 = 36 cm.",
    ],
    exercises: [
      "Find the area of a circular rangoli of radius 2.1 m.",
      "A circular plate has diameter 28 cm — find its area (π = 22/7).",
    ],
    formulas: [
      "Circle: A = πr².",
      "Semi-circle: A = ½πr²; perimeter = πr + 2r.",
      "From diameter: r = d/2 BEFORE squaring.",
    ],
    universalFacts: [
      "Squaring grows values fast: r 7 → 49; r 14 → 196 — four times the area for double the radius.",
      "22/7 works cleanly when r is a multiple of 7 (7, 14, 21, 0.7, 2.1).",
      "Circular fields and tanks ( Coroutine round structures) use the same formula in agriculture and construction.",
    ],
    examples: [
      "Rangoli r = 2.1 m: A = 22/7 × 2.1 × 2.1 = 13.86 m².",
      "Plate d = 28 → r = 14 → A = 22/7 × 196 = 616 cm².",
    ],
    examShortTricks: [
      "Underline the radius in the question; if only diameter is given, halve it in writing first.",
      "Area grows with the SQUARE of radius — doubling r quadruples A; use it for estimate checks.",
    ],
    importantStatements: [
      "πr² — the radius squared, not the diameter.",
      "A semi-circle keeps half the area but adds a straight edge to its perimeter.",
    ],
    importantNotes: [
      "Mixing π choices mid-solution (22/7 then 3.14) drifts answers — pick one and stay.",
    ],
    importantConcepts: [
      "Radius-diameter link: r = d/2 before any squaring.",
      "Curved vs straight perimeter: semi-circles pay both.",
    ],
    importantTasks: [
      "Compute the area of three round objects at home from their measured diameters.",
    ],
    specialNotes: [
      "Area units are squared (cm², m²) — writing cm for area is an automatic deduction.",
    ],
    examNotes: [
      "Semi-circle perimeter questions expect πr + 2r — the 2r term is the marked subtlety.",
    ],
    mcs: [
      {
        question: "Area for d = 28 cm (π = 22/7):",
        options: ["88 cm²", "616 cm²", "176 cm²", "1232 cm²"],
        answer: "B",
        explanation: "r = 14 → 22/7 × 196 = 616 cm².",
      },
      {
        question: "Semi-circle r = 7: perimeter =",
        options: ["22 cm", "36 cm", "44 cm", "29 cm"],
        answer: "B",
        explanation: "πr + 2r = 22 + 14 = 36 cm.",
      },
      {
        question: "Doubling the radius makes the area:",
        options: ["double", "triple", "four times", "same"],
        answer: "C",
        explanation: "Area scales with r²: (2r)² = 4r².",
      },
    ],
  },

  "mathematics-6/area-perimeter/real-world-applications": {
    confusion: [
      "Students pick area where perimeter belongs (fencing) and vice versa (tiling) — the action word decides: fence/border → perimeter; cover/paint/tile → area.",
      "Path problems subtract in the wrong order — path area = outer area − inner area, computed with BOTH pairs of dimensions.",
    ],
    practice: [
      "Sort ten real tasks into perimeter vs area (fencing, painting, skirting, tiling, ribbon, grass).",
      "Solve a path problem: park 60 × 40 with a 2 m path inside — outer 60×40, inner 56×36.",
    ],
    practiceQuestions: [
      "Q: Path area for 60 × 40 with 2 m inside path? A: 2400 − (56 × 36 = 2016) = 384 m².",
      "Q: Skirting a 5 × 4 room at Rs 90/m? A: Skirting is perimeter: 2(9) = 18 m → Rs 1,620.",
    ],
    exercises: [
      "A 0.5 km × 200 m field: convert and find the area in m².",
      "Carpet a 5 × 4 room at Rs 350/m² and skirt it at Rs 90/m — compute both bills.",
    ],
    formulas: [
      "Trigger map: fence/border/frame/ribbon → perimeter; paint/tile/carpet/grass/plough → area.",
      "Path area: A_outer − A_inner (reduce each inner side by 2 × path width).",
      "Unit discipline: convert all dimensions to one unit BEFORE computing.",
    ],
    universalFacts: [
      "Rates differ by unit: Rs/m for borders, Rs/m² for surfaces — matching the rate to the measure is the check.",
      "Nepali construction quotes paint and plaster per square metre; fencing per running metre.",
      "Path problems appear in parks, photo frames and verandahs — same structure every time.",
    ],
    examples: [
      "Frame problem: photo 30 × 20 with 5 cm frame → frame area = 40 × 30 − 30 × 20 = 1,200 − 600 = 600 cm².",
      "Mixed bill: carpet Rs 7,000 + skirting Rs 1,620 = Rs 8,620 total for the room.",
    ],
    examShortTricks: [
      "Underline the action verb in the question — fence vs paint picks the formula instantly.",
      "In path problems, write outer and inner dimensions in two labelled rows before subtracting.",
    ],
    importantStatements: [
      "Fence the boundary; fill the floor — perimeter and area never swap duties.",
      "Path = outside minus inside.",
    ],
    importantNotes: [
      "Convert km to m before multiplying — 0.5 km × 200 m must become 500 × 200.",
    ],
    importantConcepts: [
      "Path/frame region: the ring between outer and inner rectangles.",
      "Rate matching: per-metre rates pair with lengths; per-square-metre with areas.",
    ],
    importantTasks: [
      "Estimate your classroom's paint cost and floor-tile cost from measured dimensions and local rates.",
    ],
    specialNotes: [
      "Two bills in one question (carpet + skirting) test BOTH concepts — label each sub-answer.",
    ],
    examNotes: [
      "Application questions are marked on concept choice + working + units — narrate all three.",
    ],
    mcs: [
      {
        question: "Path area for 60 × 40 with 2 m inside path:",
        options: ["384 m²", "416 m²", "352 m²", "400 m²"],
        answer: "A",
        explanation: "2400 − 2016 = 384 m².",
      },
      {
        question: "Skirting 18 m at Rs 90/m costs:",
        options: ["Rs 1,620", "Rs 1,620 m²", "Rs 162", "Rs 810"],
        answer: "A",
        explanation: "Skirting is length × per-metre rate.",
      },
      {
        question: "0.5 km × 200 m field area:",
        options: ["100,000 m²", "10,000 m²", "1,000 m²", "700 m²"],
        answer: "A",
        explanation: "500 × 200 after converting km → m.",
      },
    ],
  },
};
