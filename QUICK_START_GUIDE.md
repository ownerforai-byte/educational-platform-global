# ⚡ Quick Start Guide: Classes 6–10 Platform Build

**TL;DR**: Build the complete platform structure for classes 6–10 in 6 sequential levels over ~15 hours.

---

## 📍 You Are Here

✅ **Research Complete** — All official NEB curriculum data gathered  
✅ **Plan Complete** — All 6 levels documented  
⏳ **Ready to Build** — Start with Level 1 below

---

## 🎯 The 6-Level Build System

```
┌─ LEVEL 1: Syllabus (2h) ────────────────────────────────┐
│ Extend frontend/lib/core/syllabus.ts with classes 6–10 │
│ ✓ 5 classes × 5 subjects × 231 units                   │
└────────────────────────────────────────────────────────┘
              ↓
┌─ LEVEL 2: Directories & Routing (2h) ───────────────────┐
│ Create content/notes/concepts/class-*/*/                │
│ Update frontend/lib/core/navigation.ts                  │
│ ✓ 250+ directories ready                               │
└────────────────────────────────────────────────────────┘
              ↓
┌─ LEVEL 3: Class Data (2.5h) ─────────────────────────────┐
│ Format TypeScript objects for each class (5× tasks)      │
│ ✓ Ready for Level 1 output                              │
└────────────────────────────────────────────────────────┘
              ↓
┌─ LEVEL 4: Unit Folders (1h) ─────────────────────────────┐
│ Create all unit directories with subdirectories          │
│ ✓ 230+ units structured and validated                   │
└────────────────────────────────────────────────────────┘
              ↓
┌─ LEVEL 5: Routes & Pages (4h) ──────────────────────────┐
│ Create Next.js pages for class/subject/unit              │
│ Build "Coming Soon" templates                            │
│ ✓ 260+ pages with navigation                            │
└────────────────────────────────────────────────────────┘
              ↓
┌─ LEVEL 6: Topic Pages (3h) ──────────────────────────────┐
│ Generate placeholder pages for all topics                │
│ ✓ 500+ "Coming Soon" topic pages ready                  │
└────────────────────────────────────────────────────────┘
              ↓
        🎉 COMPLETE 🎉
   Full platform scaffolding ready for content
```

---

## 📚 Reference Documents

| Document | Use This For |
|----------|---------------|
| **IMPLEMENTATION_PLAN_CLASSES_6_10.md** | Detailed 6-level breakdown with checklists |
| **EXECUTION_SUMMARY.md** | Architecture overview & post-implementation steps |
| **NEB_CURRICULUM_STRUCTURE.json** | Complete curriculum data (input for Level 1) |
| **NEB_CURRICULUM_6_TO_10_RESEARCH.md** | Detailed curriculum reference by class/subject |
| **QUICK_REFERENCE_GUIDE.txt** | One-page curriculum lookup |

---

## 🚀 Level 1: Extend Syllabus (START HERE)

### What to Do

1. Open `frontend/lib/core/syllabus.ts`
2. Read `NEB_CURRICULUM_STRUCTURE.json` to understand the data
3. Add this structure to the SYLLABUS array:

```typescript
// In frontend/lib/core/syllabus.ts, inside the SYLLABUS array:

{
  slug: "class-6-notes",
  name: "Class 6 Notes",
  subjects: [
    {
      slug: "nepali-6",
      name: "Nepali",
      description: "...",
      units: [
        {
          id: "bhasha-ra-sanskriti",
          title: "भाषा र संस्कृति — Language and Culture",
          hours: 48,
          introducedIn: 2075,
          topics: [
            "Oral traditions and folk literature",
            "Language variations and dialects",
            // ... more topics from JSON
          ]
        },
        // ... more units
      ]
    },
    // ... more subjects (english-6, mathematics-6, science-6, social-studies-6)
  ]
},
// Repeat for class-7, class-8, class-9, class-10
```

### What You'll Get
- ✅ Extended `syllabus.ts` with all classes 6–10
- ✅ TypeScript compiles without errors
- ✅ `getSyllabusByClass("class-6")` works

### Time: ~2 hours

### Success Check
```bash
# After completing Level 1, run:
npx tsc --noEmit frontend/lib/core/syllabus.ts
# Should have 0 errors
```

---

## 📂 Level 2: Create Directory Structure (AFTER Level 1)

### What to Do

1. Create all content directories:
```bash
# For each class (6, 7, 8, 9, 10) and subject and unit:
mkdir -p content/notes/concepts/class-6/nepali-6/{unit-slug}/{concepts,formula,notes,pyqs,sets,examples,mindmap,rails}
# ... repeat for all subjects and units
```

2. Update `frontend/lib/core/navigation.ts`:
```typescript
// Add class-6 through class-10 sections:
{
  id: "class-6-curriculum",
  label: "Class 6",
  icon: BookOpen,
  items: [
    { href: "/class-6-notes/nepali-6", label: "Nepali" },
    { href: "/class-6-notes/english-6", label: "English" },
    // ... all 5 subjects
  ]
}
```

### Time: ~2 hours

### Success Check
```bash
# After Level 2:
ls -d content/notes/concepts/class-6/nepali-6/* | wc -l
# Should show ~5 unit directories
```

---

## 🎨 Level 5: Create Route Pages (AFTER Levels 1–4)

### What to Do

Create these route files:

```
frontend/app/(app)/class-6-notes/page.tsx
  → Lists all subjects for Class 6

frontend/app/(app)/class-6-notes/[subject]/page.tsx
  → Lists all units in a subject

frontend/app/(app)/class-6-notes/[subject]/[unit]/page.tsx
  → Unit page with "Coming Soon" template

Repeat for class-7, class-8, class-9, class-10
```

### Template: Class Overview Page
```tsx
import { getSyllabusByClass } from "@/lib/core/syllabus";
import Link from "next/link";

export default async function ClassPage() {
  const syllabus = getSyllabusByClass("class-6-notes");
  
  return (
    <div>
      <h1>{syllabus?.name}</h1>
      <div className="grid gap-4">
        {syllabus?.subjects.map((subject) => (
          <Link key={subject.slug} href={`/class-6-notes/${subject.slug}`}>
            {subject.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
```

### Template: Subject Overview Page
```tsx
// Lists all units in the subject with "Coming Soon" note
```

### Template: Unit Page
```tsx
export default function UnitPage() {
  return (
    <div className="p-8 text-center">
      <h1>Unit Name</h1>
      <div className="mt-6 p-6 bg-blue-50 rounded-lg">
        <p className="text-lg">📚 Coming Soon</p>
        <p className="text-gray-600">Content will be added here soon.</p>
      </div>
    </div>
  );
}
```

### Time: ~4 hours

---

## 📄 Level 6: Topic Placeholder Pages (AFTER Level 5)

### What to Do

Create topic pages for each topic in each unit:

```
frontend/app/(app)/class-6-notes/[subject]/[unit]/topics/[topicSlug]/page.tsx
```

One page per topic (500+ total).

### Template: Topic Page
```tsx
export default function TopicPage({ params }) {
  return (
    <div className="p-8">
      <div className="mb-4">
        <Link href="..">← Back to Unit</Link>
      </div>
      <h1>Topic: {params.topicSlug}</h1>
      <div className="mt-6 p-6 bg-blue-50 rounded-lg">
        <p className="text-lg">📚 Coming Soon</p>
        <p className="text-gray-600">Detailed content coming soon.</p>
      </div>
    </div>
  );
}
```

### Time: ~3 hours (mostly automated)

---

## 🎯 Execution Order

1. **Day 1 AM**: Level 1 (Extend Syllabus) → 2 hours
2. **Day 1 PM**: Level 2 (Directories & Routing) → 2 hours
3. **Day 2 AM**: Level 3 (Format Class Data) → 2.5 hours
4. **Day 2 PM**: Level 4 (Create Unit Folders) → 1 hour + Level 5 start
5. **Day 3**: Level 5 (Build Routes) → 4 hours
6. **Day 4 AM**: Level 6 (Topic Pages) → 3 hours
7. **Day 4 PM**: Validation & Testing → 1 hour

**Total: 15.5 hours over ~4 days**

---

## ✅ Validation Checklist

After each level, verify:

| Level | Validation | Command |
|-------|-----------|---------|
| 1 | TypeScript compiles | `npx tsc --noEmit` |
| 2 | Directories exist | `ls -R content/notes/concepts/class-6` |
| 3 | Objects formatted | Manual review |
| 4 | 230+ unit dirs | `find content -type d -name "*-*" \| wc -l` |
| 5 | Routes work | `npm run dev` → navigate manually |
| 6 | Topic pages | Check site-index includes all pages |

---

## 🎁 After Completion

Your platform will have:

✅ **Full NEB curriculum 6–10** → 5 classes, 25 subjects, 231 units, 500+ topics  
✅ **Complete navigation** → Browse class → subject → unit → topic  
✅ **Ready for content** → Placeholder pages awaiting actual lessons  
✅ **Production-ready** → Type-safe, responsive, SEO-friendly  
✅ **Extensible** → Can add more classes/subjects anytime  

---

## 📞 Need Help?

- **For curriculum structure**: See `NEB_CURRICULUM_6_TO_10_RESEARCH.md`
- **For detailed plan**: See `IMPLEMENTATION_PLAN_CLASSES_6_10.md`
- **For architecture**: See `EXECUTION_SUMMARY.md`
- **For quick lookup**: See `QUICK_REFERENCE_GUIDE.txt`

---

## 🚀 Ready? Start Level 1 Now!

```bash
cd c:\Users\ASUS\Desktop\rn

# 1. Read the curriculum data:
cat NEB_CURRICULUM_STRUCTURE.json | head -100

# 2. Open the syllabus file:
code frontend/lib/core/syllabus.ts

# 3. Begin adding classes 6–10 following the JSON structure

# 4. Compile to check for errors:
npx tsc --noEmit
```

Good luck! 🎓✨
