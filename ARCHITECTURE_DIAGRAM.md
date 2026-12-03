# 🏗️ Architecture Diagram: Classes 6–10 Platform Structure

---

## High-Level System Architecture

```
┌────────────────────────────────────────────────────────────────────┐
│                     CLASSES 6–10 PLATFORM                         │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  FRONTEND (Next.js 16)                                            │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │                                                              │ │
│  │  Routes: /class-{6-10}-notes/{subject}/{unit}/topics/{topic}│ │
│  │                                                              │ │
│  │  ├─ Class Overview Pages                   (5 pages)        │ │
│  │  ├─ Subject Pages                          (25 pages)       │ │
│  │  ├─ Unit Pages (Coming Soon)               (231 pages)      │ │
│  │  └─ Topic Pages (Coming Soon)              (500+ pages)     │ │
│  │                                                              │ │
│  │  Components:                                                │ │
│  │  ├─ Navigation (sidebar, mobile drawer)                    │ │
│  │  ├─ Breadcrumb navigation (class→subject→unit→topic)       │ │
│  │  ├─ "Coming Soon" template                                 │ │
│  │  └─ Topic list with links                                  │ │
│  │                                                              │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                            ↕                                       │
│  DATA LAYER                                                        │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │                                                              │ │
│  │  frontend/lib/core/syllabus.ts                              │ │
│  │  ├─ CLASS_TRACK_SLUGS: "class-11" | "class-12" | "class-6" │ │
│  │  │                               | "class-7" | "class-8"   │ │
│  │  │                               | "class-9" | "class-10"  │ │
│  │  │                                                          │ │
│  │  ├─ SYLLABUS: ClassSyllabus[]                              │ │
│  │  │  ├─ Class 11 (12 subjects, 100+ units)                │ │
│  │  │  ├─ Class 12 (12 subjects, 100+ units)                │ │
│  │  │  ├─ Class 6 (5 subjects, 25 units) ← NEW             │ │
│  │  │  ├─ Class 7 (5 subjects, 25 units) ← NEW             │ │
│  │  │  ├─ Class 8 (5 subjects, 25 units) ← NEW             │ │
│  │  │  ├─ Class 9 (5 subjects, 25 units) ← NEW             │ │
│  │  │  └─ Class 10 (5 subjects, 25 units) ← NEW            │ │
│  │  │                                                          │ │
│  │  └─ getSyllabusByClass(classSlug): ClassSyllabus           │ │
│  │  └─ findSubjectBySlug(subjectSlug): Subject + ClassSlug   │ │
│  │  └─ getUnitSyllabus(subject, unitId): SyllabusUnit        │ │
│  │                                                              │ │
│  │  frontend/lib/core/navigation.ts                            │ │
│  │  ├─ Class 6 section                                        │ │
│  │  ├─ Class 7 section                                        │ │
│  │  ├─ Class 8 section                                        │ │
│  │  ├─ Class 9 section                                        │ │
│  │  └─ Class 10 section                                       │ │
│  │                                                              │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘

BACKEND (Express + Supabase)
├─ No changes needed for scaffolding
└─ Ready for future API extensions

CONTENT STORAGE
└─ content/notes/concepts/
   ├─ class-6/{subject}/{unit}/{concepts,formula,notes,pyqs,sets,examples}
   ├─ class-7/{subject}/{unit}/{concepts,formula,notes,pyqs,sets,examples}
   ├─ class-8/{subject}/{unit}/{concepts,formula,notes,pyqs,sets,examples}
   ├─ class-9/{subject}/{unit}/{concepts,formula,notes,pyqs,sets,examples}
   └─ class-10/{subject}/{unit}/{concepts,formula,notes,pyqs,sets,examples}
```

---

## Directory Structure (Content Layers)

```
content/notes/concepts/
│
├─ class-11/           (Existing)
│  ├─ biology-11/
│  │  ├─ biomolecules-and-cell-biology/
│  │  │  ├─ concepts/
│  │  │  ├─ formula/
│  │  │  ├─ notes/
│  │  │  ├─ pyqs/
│  │  │  ├─ sets/
│  │  │  ├─ examples/
│  │  │  ├─ mindmap/
│  │  │  └─ rails/
│  │  └─ ... (13 more units)
│  ├─ chemistry-11/
│  ├─ physics-11/
│  ├─ english-11/
│  └─ nepali-11/
│
├─ class-12/           (Existing)
│  ├─ biology-12/
│  ├─ chemistry-12/
│  ├─ physics-12/
│  ├─ english-12/
│  └─ nepali-12/
│
├─ class-6/            (NEW)
│  ├─ nepali-6/
│  │  ├─ bhasha-ra-sanskriti/
│  │  │  ├─ concepts/
│  │  │  ├─ formula/
│  │  │  ├─ notes/
│  │  │  ├─ pyqs/
│  │  │  ├─ sets/
│  │  │  ├─ examples/
│  │  │  ├─ mindmap/
│  │  │  └─ rails/
│  │  ├─ kavita-ra-kahani/
│  │  ├─ vyakarana-ra-shabd/
│  │  ├─ samvad-ra-lekhan/
│  │  └─ sahitya-parichaya/
│  │
│  ├─ english-6/
│  │  ├─ greetings-introduction/
│  │  ├─ family-daily-life/
│  │  ├─ school-and-education/
│  │  ├─ food-and-shopping/
│  │  ├─ health-and-body/
│  │  ├─ places-and-directions/
│  │  ├─ entertainment-and-leisure/
│  │  └─ writing-skills/
│  │
│  ├─ mathematics-6/
│  │  ├─ numbers-and-operations/
│  │  ├─ fractions-and-decimals/
│  │  ├─ geometry-basics/
│  │  ├─ measurement-and-statistics/
│  │  ├─ patterns-and-sequences/
│  │  ├─ algebraic-thinking/
│  │  ├─ data-handling/
│  │  └─ practical-applications/
│  │
│  ├─ science-6/
│  │  ├─ living-and-non-living-things/
│  │  ├─ human-body-and-health/
│  │  ├─ plants-and-animals/
│  │  ├─ matter-and-materials/
│  │  ├─ forces-and-motion/
│  │  ├─ light-and-energy/
│  │  ├─ earth-and-space/
│  │  ├─ weather-and-climate/
│  │  └─ environmental-science/
│  │
│  └─ social-studies-6/
│     ├─ introduction-to-geography/
│     ├─ people-and-cultures/
│     ├─ early-civilizations/
│     ├─ asia-and-nepal/
│     ├─ government-and-civics/
│     ├─ economics-basics/
│     ├─ map-skills/
│     └─ community-and-society/
│
├─ class-7/            (NEW)
│  ├─ nepali-7/
│  ├─ english-7/
│  ├─ mathematics-7/
│  ├─ science-7/
│  └─ social-studies-7/
│
├─ class-8/            (NEW)
│  ├─ nepali-8/
│  ├─ english-8/
│  ├─ mathematics-8/
│  ├─ science-8/
│  └─ social-studies-8/
│
├─ class-9/            (NEW)
│  ├─ nepali-9/
│  ├─ english-9/
│  ├─ mathematics-9/
│  ├─ science-9/
│  └─ social-studies-9/
│
└─ class-10/           (NEW)
   ├─ nepali-10/
   ├─ english-10/
   ├─ mathematics-10/
   ├─ science-10/
   └─ social-studies-10/

(Each subject contains 5–10 unit folders with the same 8-subfolder structure)
```

---

## Route Structure (Frontend URLs)

```
frontend/app/(app)/
│
├─ class-11-notes/     (Existing)
│  ├─ page.tsx
│  ├─ [subject]/
│  │  ├─ page.tsx
│  │  └─ [unit]/
│  │     ├─ page.tsx
│  │     └─ topics/
│  │        └─ [topicSlug]/
│  │           └─ page.tsx
│  └─ ... (12 subjects)
│
├─ class-12-notes/     (Existing)
│  ├─ page.tsx
│  ├─ [subject]/
│  │  ├─ page.tsx
│  │  └─ [unit]/
│  │     ├─ page.tsx
│  │     └─ topics/
│  │        └─ [topicSlug]/
│  │           └─ page.tsx
│  └─ ... (12 subjects)
│
├─ class-6-notes/      (NEW)
│  ├─ page.tsx
│  │  └─ Lists: Nepali, English, Mathematics, Science, Social Studies
│  ├─ [subject]/
│  │  ├─ page.tsx
│  │  │  └─ Lists: Unit 1, Unit 2, Unit 3, Unit 4, Unit 5
│  │  └─ [unit]/
│  │     ├─ page.tsx
│  │     │  └─ Coming Soon (Unit Details)
│  │     └─ topics/
│  │        └─ [topicSlug]/
│  │           └─ page.tsx
│  │              └─ Coming Soon (Topic Details)
│  │
│  ├─ nepali-6/
│  │  ├─ bhasha-ra-sanskriti/page.tsx
│  │  ├─ kavita-ra-kahani/page.tsx
│  │  ├─ vyakarana-ra-shabd/page.tsx
│  │  ├─ samvad-ra-lekhan/page.tsx
│  │  └─ sahitya-parichaya/page.tsx
│  │
│  ├─ english-6/
│  │  ├─ greetings-introduction/page.tsx
│  │  ├─ family-daily-life/page.tsx
│  │  ├─ school-and-education/page.tsx
│  │  └─ ... (5 more units)
│  │
│  ├─ mathematics-6/
│  │  ├─ numbers-and-operations/page.tsx
│  │  ├─ fractions-and-decimals/page.tsx
│  │  └─ ... (6 more units)
│  │
│  ├─ science-6/
│  │  ├─ living-and-non-living-things/page.tsx
│  │  ├─ human-body-and-health/page.tsx
│  │  └─ ... (7 more units)
│  │
│  └─ social-studies-6/
│     ├─ introduction-to-geography/page.tsx
│     ├─ people-and-cultures/page.tsx
│     └─ ... (6 more units)
│
├─ class-7-notes/      (NEW — same structure as class-6)
│  ├─ page.tsx
│  ├─ [subject]/
│  │  └─ [unit]/
│  │     └─ topics/[topicSlug]/page.tsx
│  └─ ... (25–50 route files)
│
├─ class-8-notes/      (NEW — same structure as class-6)
│
├─ class-9-notes/      (NEW — same structure as class-6)
│
└─ class-10-notes/     (NEW — same structure as class-6)

TOTAL NEW ROUTES:
├─ 5 class overview pages
├─ 25 subject pages
├─ 230 unit pages
└─ 500+ topic pages
```

---

## Data Type Hierarchy

```
ClassSyllabus
├─ slug: "class-6-notes"
├─ name: "Class 6 Notes"
└─ subjects: SubjectSyllabus[]
   │
   ├─ SubjectSyllabus
   │  ├─ slug: "nepali-6"
   │  ├─ name: "Nepali"
   │  ├─ description: "..."
   │  ├─ notesUrl: "/class-6-notes/nepali-6"
   │  └─ units: SyllabusUnit[]
   │     │
   │     ├─ SyllabusUnit
   │     │  ├─ id: "bhasha-ra-sanskriti"
   │     │  ├─ title: "भाषा र संस्कृति"
   │     │  ├─ hours: 48
   │     │  ├─ introducedIn: 2075
   │     │  └─ topics: string[]
   │     │     ├─ "Oral traditions and folk literature"
   │     │     ├─ "Language variations and dialects"
   │     │     └─ ... (3–8 topics per unit)
   │     │
   │     ├─ SyllabusUnit (more)
   │     └─ ...
   │
   ├─ SubjectSyllabus (english-6)
   ├─ SubjectSyllabus (mathematics-6)
   ├─ SubjectSyllabus (science-6)
   └─ SubjectSyllabus (social-studies-6)

ClassSyllabus (class-7-notes)
├─ ...
│
ClassSyllabus (class-8-notes)
├─ ...
│
ClassSyllabus (class-9-notes)
├─ ...
│
ClassSyllabus (class-10-notes)
├─ ...
```

---

## Navigation Flow

```
User (Guest or Logged In)
  │
  ├─→ Homepage
  │
  └─→ Sidebar / Navigation Menu
     │
     ├─ Class 11 Section
     │  ├─ Biology → Units → Topics
     │  ├─ Chemistry → Units → Topics
     │  └─ ... (12 subjects)
     │
     ├─ Class 12 Section
     │  ├─ Biology → Units → Topics
     │  └─ ... (12 subjects)
     │
     ├─ Class 6 Section ← NEW
     │  ├─ Nepali → Units (5) → Topics
     │  ├─ English → Units (8) → Topics
     │  ├─ Mathematics → Units (8) → Topics
     │  ├─ Science → Units (9) → Topics
     │  └─ Social Studies → Units (8) → Topics
     │
     ├─ Class 7 Section ← NEW
     │  ├─ ... (5 subjects, same structure)
     │
     ├─ Class 8 Section ← NEW
     │  ├─ ... (5 subjects, same structure)
     │
     ├─ Class 9 Section ← NEW
     │  ├─ ... (5 subjects, same structure)
     │
     └─ Class 10 Section ← NEW
        ├─ ... (5 subjects, same structure)
```

---

## Implementation Phasing

```
PHASE 1: Foundation (Level 1)
├─ Extend frontend/lib/core/syllabus.ts
└─ Add classes 6–10 with all subjects and units

PHASE 2: Structure (Levels 2–4)
├─ Create content directory tree
├─ Update navigation routing
└─ Create unit folders

PHASE 3: Routes (Levels 5–6)
├─ Create Next.js route pages
├─ Add "Coming Soon" templates
└─ Create topic placeholder pages

PHASE 4: Validation (Post-Implementation)
├─ Run TypeScript check
├─ Test navigation
├─ Verify all links work
└─ Run npm run check:all

PHASE 5: Content Population (Future)
├─ Populate content systematically by class
├─ Add notes, formulas, examples
├─ Link to PYQs and practice sets
└─ Integrate interactive features (quizzes, AI tutoring, labs)
```

---

## Key Statistics

| Metric | Count |
|--------|-------|
| **New Classes** | 5 (6, 7, 8, 9, 10) |
| **Subjects per Class** | 5 (Nepali, English, Math, Science, Social Studies) |
| **Total Subjects** | 25 |
| **Units per Subject** | 5–10 (avg ~9) |
| **Total Units** | 231 |
| **Topics per Unit** | 3–8 (avg ~5) |
| **Total Topics** | 500+ |
| **New Directories** | 250+ |
| **New Routes** | 260+ (class + subject + unit) |
| **Topic Pages** | 500+ |
| **Total Pages** | 760+ |

---

## Success Indicators (Post-Build)

✅ **Syllabus**: `getSyllabusByClass("class-6")` returns complete data  
✅ **Navigation**: All class 6–10 sections appear in sidebar  
✅ **Routes**: `/class-6-notes/nepali-6/bhasha-ra-sanskriti` loads successfully  
✅ **Topics**: `/class-6-notes/nepali-6/bhasha-ra-sanskriti/topics/oral-traditions-folk-literature` shows Coming Soon  
✅ **Breadcrumbs**: User can navigate: Class 6 → Nepali → Unit → Topic  
✅ **TypeScript**: `npm run check` passes with 0 errors  
✅ **Performance**: All pages load in <2 seconds  
✅ **Mobile**: All pages responsive on all devices  

---

## Ready for Content Population

After scaffolding complete, platform supports:

```
Systematic Content Addition

For Each Class (6, 7, 8, 9, 10):
  For Each Subject (5):
    For Each Unit (avg 9):
      For Each Topic (3–8):
        1. Write theory & explanations
        2. Add worked examples
        3. Create practice problems
        4. Link to PYQs
        5. Add formulas & key concepts
        6. Embed diagrams/videos
        7. Create flashcards
        8. Build mini-quizzes
        
Result: 1,000+ content pieces across all classes
```

---

**This architecture scales seamlessly. Ready to build! 🚀**
