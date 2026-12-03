# 📋 Implementation Plan: Classes 6–10 Platform Scaffolding

**Status**: Ready for Execution  
**Last Updated**: 2024  
**Scope**: Build complete domain structure for classes 6, 7, 8, 9, 10 (following classes 11 & 12 architecture)

---

## Overview

This plan breaks down the creation of the full educational platform structure for classes 6–10 into 6 sequential levels, each building on the previous. All official NEB curriculum data has been researched and is available in `NEB_CURRICULUM_STRUCTURE.json`.

**Total Deliverables**: 
- **1 extended syllabus file** (TypeScript)
- **250+ directory structures** (content folders)
- **250+ "Coming Soon" placeholder pages** (Next.js)
- **5 class launch pages** (optional, for future content)

---

## Level 1: Domain Structure — Extend Syllabus (FOUNDATION)

### Task 1.1: Extend `frontend/lib/core/syllabus.ts`

**Goal**: Add classes 6–10 to the SYLLABUS array with complete subject/unit hierarchy.

**Input**: `NEB_CURRICULUM_STRUCTURE.json` (research output)

**Output**: 
- Updated `frontend/lib/core/syllabus.ts` with:
  - 5 new ClassSyllabus entries (class-6-notes through class-10-notes)
  - 25 SubjectSyllabus entries (5 subjects × 5 classes)
  - ~230 SyllabusUnit entries with official NEB unit titles
  - All units with their topics (as strings per NEB spec)

**Checklist**:
- [ ] Parse `NEB_CURRICULUM_STRUCTURE.json`
- [ ] Convert to TypeScript types (ClassSyllabus, SubjectSyllabus, SyllabusUnit)
- [ ] Add to SYLLABUS array in curriculum order
- [ ] Update CLASS_TRACK_SLUGS to include "class-6-notes" through "class-10-notes"
- [ ] Validate no duplicate slugs across all classes
- [ ] Run TypeScript compiler (no errors)
- [ ] Test with `getSyllabusByClass("class-6")`

**Effort**: ~2 hours

---

## Level 2: Sub-domain Work — Directory & Routing

### Task 2.1: Create Content Directory Structure

**Goal**: Build `content/notes/concepts/class-{6,7,8,9,10}/{subject}/` folders.

**Commands**:
```bash
# For each class 6-10 and each subject (5 subjects per class):
mkdir -p content/notes/concepts/class-6/nepali-6/{unit-slug}/{concepts,formula,notes,pyqs,sets,examples,mindmap,rails}
mkdir -p content/notes/concepts/class-6/english-6/{unit-slug}/{concepts,formula,notes,pyqs,sets,examples,mindmap,rails}
# ... repeat for mathematics-6, science-6, social-studies-6
# ... repeat for classes 7, 8, 9, 10
```

**Expected Output**: 
- 250+ directories (5 subjects × 5 classes × ~10 units avg)

**Checklist**:
- [ ] All class-6 through class-10 directories created
- [ ] All subject folders created
- [ ] All unit slug folders created (from syllabus)
- [ ] All 8 subfolder types (concepts, formula, notes, pyqs, sets, examples, mindmap, rails) exist per unit
- [ ] Verify: `ls -R content/notes/concepts/class-6/` shows full tree

**Effort**: ~1 hour (scripted)

---

### Task 2.2: Register Classes in Navigation & Site Index

**Goal**: Add class-6–class-10 to navigation, site index, and access level rules.

**Files to Update**:
1. `frontend/lib/core/navigation.ts` — Add class nav sections
2. `frontend/lib/core/site-index.ts` — Regenerate index (auto if scripted)
3. `frontend/lib/core/access-level.ts` — Ensure class access rules consistent

**Checklist**:
- [ ] Class 6–10 sections added to `curriculumItems` or equiv in navigation.ts
- [ ] All subjects linked at `/class-N-notes/{subject}`
- [ ] Site index regenerated
- [ ] No broken route references
- [ ] Access levels default to "member" (matches class 11/12)

**Effort**: ~1 hour

---

## Level 3: Class Syllabi — Extend TypeScript Types

### Task 3.1–3.5: Validate & Format Each Class

**Task 3.1**: Class 6 — Nepali, English, Mathematics, Science, Social Studies
**Task 3.2**: Class 7 — (same 5 subjects)
**Task 3.3**: Class 8 — (same 5 subjects)
**Task 3.4**: Class 9 — (same 5 subjects)
**Task 3.5**: Class 10 — (same 5 subjects)

**Per Class Checklist**:
- [ ] Parse NEB curriculum JSON for that class
- [ ] Extract all 5 subjects
- [ ] For each subject: extract all units with official titles
- [ ] For each unit: list all topics (3–5 sample topics minimum, all as strings)
- [ ] Assign teaching hours where available
- [ ] Generate unit slugs (kebab-case from titles)
- [ ] Validate no duplicate unit IDs within subject
- [ ] Create TypeScript object (ClassSyllabus type)

**Result Per Task**: One formatted ClassSyllabus object ready for `frontend/lib/core/syllabus.ts`

**Effort**: ~30 min each = 2.5 hours total

---

## Level 4: Units Creation — Directory Structure

### Task 4.1: Create All Unit Folders (All Classes & Subjects)

**Goal**: Ensure every unit from syllabus has a corresponding directory structure.

**Input**: Updated `frontend/lib/core/syllabus.ts` with all units

**Script**:
```bash
npm run create-class-structure -- --classes 6 7 8 9 10
# (Creates all directories from syllabus definitions)
```

**Expected Output**: 
- ~230 unit directories (all classes × all subjects × all units)
- Each with the standard 8 subdirectories: concepts/, formula/, notes/, pyqs/, sets/, examples/, mindmap/, rails/

**Validation**:
- [ ] `find content/notes/concepts/class-* -type d -name "*-*" | wc -l` ≥ 230
- [ ] No broken symlinks
- [ ] File structure matches syllabus

**Effort**: ~1 hour (mostly scripted)

---

## Level 5: Unit Pages — Routing & Templates

### Task 5.1: Create Next.js Route Structure

**Goal**: Build routes for class/subject/unit pages with "Coming Soon" templates.

**Route Structure**:
```
frontend/app/(app)/class-6-notes/
  ├── page.tsx (class 6 overview)
  └── [subject]/
      ├── page.tsx (subject overview)
      └── [unit]/
          └── page.tsx (unit page — "Coming Soon" template)

frontend/app/(app)/class-7-notes/
  ... (same structure)
...
frontend/app/(app)/class-10-notes/
  ... (same structure)
```

**Files to Create**:
1. `frontend/app/(app)/class-6-notes/page.tsx` — Class 6 overview (list of subjects)
2. `frontend/app/(app)/class-6-notes/[subject]/page.tsx` — Subject overview (list of units)
3. `frontend/app/(app)/class-6-notes/[subject]/[unit]/page.tsx` — Unit page (Coming Soon)
4. Repeat for classes 7, 8, 9, 10

**Template: Class Overview Page**
```tsx
// Lists all subjects for that class with links
// Uses data from syllabus.ts
```

**Template: Subject Page**
```tsx
// Lists all units in that subject with links
// Shows unit title, hours, topic count
```

**Template: Unit Page (Coming Soon)**
```tsx
// Shows unit details and "Coming Soon" placeholder
// Ready for content to be added later
```

**Checklist**:
- [ ] All 5 class-N-notes directories created
- [ ] All subject pages created (~25 total)
- [ ] All unit pages created (~230 total)
- [ ] "Coming Soon" template shows unit title, hour count, topic list
- [ ] Navigation links work (class → subject → unit)
- [ ] No broken imports
- [ ] TypeScript compilation passes
- [ ] Pages are listed in site-index

**Effort**: ~4 hours (template creation + per-class structure)

---

## Level 6: Content Scaffold — Placeholder Pages

### Task 6.1: Generate Topic Placeholder Pages

**Goal**: Create a "Coming Soon" page for each topic within each unit.

**Approach**:
1. For each unit with N topics:
2. Create N placeholder pages under `frontend/app/(app)/class-{N}-notes/[subject]/[unit]/topics/[topicSlug]/page.tsx`
3. Each shows: topic title, unit context, "Coming Soon" message

**Expected Output**: 
- ~500+ topic placeholder pages (3–10 topics per unit × ~230 units)

**Template: Topic Page**
```tsx
// Shows topic title + "Content coming soon"
// No broken links
```

**Checklist**:
- [ ] All topic placeholders created
- [ ] Topic slugs generated from syllabus titles
- [ ] No duplicate topic slugs per unit
- [ ] Topic pages linked from unit pages
- [ ] Breadcrumb navigation works
- [ ] Mobile responsive
- [ ] No console errors

**Effort**: ~3 hours (mostly scripted generation)

---

## Implementation Timeline

| Phase | Level | Tasks | Hours | Cumulative |
|-------|-------|-------|-------|-----------|
| **Foundation** | 1 | Extend syllabus | 2 | 2 |
| **Structure** | 2 | Create directories & routing | 2 | 4 |
| **Definition** | 3 | Format all classes (5×) | 2.5 | 6.5 |
| **Build Directories** | 4 | Create unit folders | 1 | 7.5 |
| **Build Routes** | 5 | Create unit/subject/class pages | 4 | 11.5 |
| **Build Placeholders** | 6 | Generate topic pages | 3 | 14.5 |

**Total Estimated Time**: ~15 hours of focused work

---

## Success Criteria

✅ **Level 1**: 
- Syllabus extended with 5 classes, 25 subjects, 230 units
- TypeScript compiles without errors
- `getSyllabusByClass("class-6")` returns complete data

✅ **Level 2**: 
- 250+ unit directories exist in `content/notes/concepts/`
- Navigation updated with class 6–10 sections

✅ **Level 3**: 
- All class data formatted and validated

✅ **Level 4**: 
- All unit folders created with correct structure

✅ **Level 5**: 
- All routes compile and navigate correctly
- "Coming Soon" pages render without errors

✅ **Level 6**: 
- 500+ topic placeholder pages created and navigable
- Full breadcrumb navigation works
- Site index includes all new pages

---

## Post-Implementation (Content Addition)

Once scaffolding is complete, content can be added systematically:

1. **Subject by subject**: Fill each subject's units
2. **Unit by unit**: Add notes, formulas, questions, examples
3. **Topic by topic**: Create detailed lesson pages with:
   - Theory & explanations
   - Worked examples
   - Practice problems
   - Interactive visuals (diagrams, animations)
   - Formula sheets
   - PYQ links

---

## Files Reference

| File | Purpose |
|------|---------|
| `NEB_CURRICULUM_STRUCTURE.json` | Official curriculum data (input) |
| `NEB_CURRICULUM_6_TO_10_RESEARCH.md` | Reference documentation |
| `frontend/lib/core/syllabus.ts` | TypeScript definitions (output of Level 1) |
| `frontend/lib/core/navigation.ts` | Navigation registry (output of Level 2) |
| `content/notes/concepts/class-*/` | Content directory structure (output of Level 4) |
| `frontend/app/(app)/class-*/` | Route pages (output of Level 5–6) |

---

## Next Steps

1. **Review this plan** ← You are here
2. **Execute Level 1** (extend syllabus)
3. **Execute Level 2** (create directories & routing)
4. **Execute Levels 3–6** (build complete structure)
5. **Validation**: Run `npm run check` and `npm run check:all`
6. **Begin content population** (systematic, by subject)

---

**Ready to begin? Start with Level 1 ✓**
