# Website Improvement Package — NEB Class 11 & 12 Study Platform

**Prepared for:** {{FINAL_BRAND_NAME}} (replace this placeholder everywhere with the final brand name)
**Prepared by:** Content & IA audit
**Scope:** Public website — homepage, Class 11/12 pages, Features, Parents, Footer, microcopy, SEO, implementation plan

> **How to read this document**
> - Text inside code fences is **final replacement copy** — paste it as-is (after swapping `{{FINAL_BRAND_NAME}}`).
> - Claims marked ⚠️ **UNVERIFIED** must not go live until the academic or content owner confirms them.
> - Anything marked **Status requires verification** must be checked against the live product before publishing.

---

## 1. Brand clarity

### Problem
The site currently uses at least four competing names: "Ravikisan's Platform" (browser title on `/`), "Verner", "Veer" (used both as platform name and assistant name), and a long descriptive product title. Students and parents cannot tell what the product is called, who Veer is, or who the creator is.

### Recommended naming architecture

| Layer | Name | Where it appears | Where it must NOT appear |
|---|---|---|---|
| **Public brand** | `{{FINAL_BRAND_NAME}}` | Page titles, logo, footer, all references to the product | — |
| **Product description** | "An independent, syllabus-first learning environment for NEB Class 11 and 12 students." | Homepage hero sub-line, About page first paragraph, meta descriptions | Never used as a *name* — only as a description |
| **AI study assistant** | **Veer** — always written as "Veer, the AI study assistant" on first mention per page, then "Veer" | Ask Veer page, AI-related features, parent section, AI-use statement | Never as the platform name; never in the logo or browser title |

### Rules that follow from this architecture

1. **One brand name everywhere.** Retire "Ravikisan's Platform", "Verner" and any descriptive title from user-visible text. The browser title on `/` changes from `"Ravikisan's Platform | NEB Class 11 & 12"` to `"{{FINAL_BRAND_NAME}} — NEB Class 11 & 12 Study Platform"`.
2. **Veer is a persona inside the product, never the product.** Every first mention on a page reads: *"Veer, the AI study assistant."* Veer never signs homepage sections, never appears in the logo, and never owns a CTA like "Ask Veer to plan your whole year."
3. **Ravikisan Shah is Creator & Owner, footer only.** No page title, hero, nav item, feature card, testimonial or CTA carries the name. Details in Section 10.
4. **No new product names.** Do not introduce sub-brand names for features. Internal names may survive in parentheses: e.g. "Practice sets (rails)". See Section 3.
5. **Internal admin is not a brand or a plan.** `/admin`, "Owner" home, "Owner" tier — none of these appear in public copy. "Owner" is never listed as a customer plan anywhere public.

### Naming decision checklist (for the final brand-name choice)

- [ ] One or two words, easy to say in Nepali and English
- [ ] Not a single person's name (so it doesn't compete with the creator's identity)
- [ ] Does not imply NEB, CDC or government affiliation
- [ ] Available as a domain and not confusingly similar to an existing Nepali ed-tech brand
- [ ] Works in a short browser title: `{{FINAL_BRAND_NAME}} — NEB Class 11 & 12`

---

## 2. Information architecture

### Problem
The sidebar registry in `frontend/lib/core/navigation.ts` exposes 25+ primary items to signed-in users (Dashboard, Planner, SRS, Mock Exams, Analytics, Study Spaces, Leaderboard, Certificates, Changelog, Platform Status, six class hubs, plus labs and experiments), and the public marketing surface mixes entrance prep (IOE, CEE), general knowledge and daily-life features into the same journey. Public Class 11/12 pages have thin index content. Plan terminology leaks into study pages.

### Primary navigation (public site, max 7 items)

| # | Label | Links to | Notes |
|---|---|---|---|
| 1 | **Home** | `/` | |
| 2 | **Class 11** | `/class-11` | Subject + chapter index (Section 5) |
| 3 | **Class 12** | `/class-12` | Same template (Section 5) |
| 4 | **Features** | `/features` | Outcome-organised (Section 6) |
| 5 | **Ask Veer** | `/ask-veer` | One page explaining what Veer is, what it can and cannot do, and the AI-use statement |
| 6 | **About** | `/about` | Editorial policy, curriculum sources, independence statement (Section 7) |
| 7 | **View Plan** | `/plans` | **Single link.** No dropdown, no tiers, no prices, no credit balances |

**Implementation notes**

- "View Plan" is the *only* plan-related element in navigation. Remove any plan badges, credit counters, tier names or "Owner" indicators from public navigation. (Signed-in sidebar may show a credits balance only inside the app shell, never on public pages.)
- Class 6–10 hubs, IOE, CEE, Loksewa-type content, general knowledge, "Mind Studio", labs and experiments move to a **secondary "More" area** (footer column or a "More resources" link) or are removed from the public journey until Class 11/12 is solid. They must not appear in the primary nav or homepage.
- Signed-in app navigation is out of scope for the public rewrite, but the same principle applies: group study tools under **Study**, **Practise**, **Revise**, **Ask Veer** and keep plan/billing under **Account**.

### Page-by-page specification

For every page: **Purpose → Primary audience → Primary CTA → Required sections.**

#### Home `/`
- **Purpose:** Explain in under 10 seconds what the platform is, for whom, and how it works; route visitors to Class 11, Class 12 or the syllabus.
- **Primary audience:** NEB Class 11 and 12 students; parents skimming over a student's shoulder.
- **Primary CTA:** `Start studying free` (once, in hero; repeated once at final CTA).
- **Secondary CTA:** `Explore the syllabus`.
- **Required sections:** Announcement/trust line · Hero · Three primary benefits · How it works (3 steps) · Sample-learning preview · Core study tools · Student workflow · Parent section · Independence & AI boundary · Final CTA · Compact FAQ. *(Full copy in Section 4.)*

#### Class 11 `/class-11`
- **Purpose:** Show exactly what is available for Class 11, subject by subject, chapter by chapter — and let a student start a lesson in one click.
- **Primary audience:** New Class 11 students; students moving up from Class 10.
- **Primary CTA:** `Start studying free`.
- **Required sections:** Class introduction · Six subjects · Unit/chapter index · What a lesson contains · Public sample lesson · Worked-question preview · Curriculum-source statement · Last-reviewed date · Report-a-correction link · CTA. *(Template in Section 5.)*

#### Class 12 `/class-12`
- Same purpose, audience, CTA and required sections as Class 11, with Class 12 curriculum. Board-exam-relevant framing is allowed (" organised around the NEB Class 12 curriculum"), but no grade or outcome promises.

#### Features `/features`
- **Purpose:** Show how the platform supports the six stages of studying, without a feature dump.
- **Primary audience:** Students comparing study tools; parents checking value.
- **Primary CTA:** `Start studying free`.
- **Required sections:** Six outcome stages (Section 6) · Beta/planned status legend · Link to Ask Veer · View Plan link at the end only.

#### Ask Veer `/ask-veer`
- **Purpose:** Explain what Veer is, what it does well, what it cannot do, and how students should use it (support, not substitute).
- **Primary audience:** Students curious about AI use; parents with AI concerns.
- **Primary CTA:** `Ask Veer` (opens the assistant for signed-in users) or `Start studying free`.
- **Required sections:** What Veer is · What it can help with · What it won't do (no exam answers for you, no guaranteed accuracy) · How to use it well · AI-use statement · Link to parents section · Status label if in beta.

#### About `/about`
- **Purpose:** Explain why the platform exists, how content is made and reviewed, and how independent it is.
- **Primary audience:** Parents, teachers, and students doing diligence.
- **Primary CTA:** `Explore the syllabus` (secondary) and `Start studying free`.
- **Required sections:** Mission (2–3 sentences) · How content is produced and reviewed · Editorial policy · Curriculum sources · Independence disclaimer · Error-reporting process · Planned roadmap · **No creator biography section** — the name appears only via the standard footer.

#### Parents `/parents`
- **Purpose:** Answer a parent's questions in plain language: what is this, is it safe, what does it cost, what does it not promise.
- **Primary audience:** Parents/guardians of NEB Class 11–12 students.
- **Primary CTA:** `View Plan` (this is the one page where plan access is the expected next step).
- **Required sections:** Section 8 copy.

#### Plan page `/plans` (existing — not rewritten here)
- Single dedicated page; this task only standardises the *entry link label* ("View Plan") and requires the page itself to be the only place tiers/prices/credits are explained. The link label must be identical on every page: **View Plan**.

#### Support pages (linked in footer, not nav)
- `/help` (Help centre), `/legal/privacy`, `/legal/terms`, editorial policy, curriculum sources, report-a-correction. All live in the footer.

### Contradictions found between pages (fix list)

1. `/` title says "Ravikisan's Platform" while landing copy elsewhere uses "Verner" and "Veer" — three names on one site.
2. Public footer currently renders social links as **icons only** (`public-footer.tsx` uses `aria-label` + icon). The required design is labelled text links under "Find us on" (accessible and clearer for parents). Keep icons if brand style demands, but each must have a visible text label beside it.
3. `/plans` exists but public pages link to plan info with inconsistent labels (e.g., plan-related copy inside study pages); standardise on **View Plan**.
4. Class 6–10 and entrance-prep content appears in navigation at the same level as Class 11/12 — dilutes the stated product scope.
5. Owner/admin surfaces (`/admin/*`, owner home) sit in the same route tree as customer pages; ensure nothing from them (tier names, "Owner") leaks into public or customer copy.

---

## 3. Feature organisation

### Problem
Features are duplicated across landing pages, grouped by internal architecture rather than by what a student is trying to do, and use unexplained internal terms: **sparks, rails, consoles, deep-dive, unlocks**. Available and planned features are mixed. Owner/admin tools sit beside study features.

### Status legend (must appear on the Features page and anywhere a feature is listed)

> **Available** — you can use this now. · **Beta** — you can try it now; details may change. · **Planned** — being built; not usable yet. · **Status requires verification** — confirm before publishing.

### Six plain-language categories

**Rule:** every public feature must sit in exactly one category. Duplicates removed. Internal/admin features never appear in public lists.

#### 1. Notes and lessons
| Plain-language name | Old/internal name | Status |
|---|---|---|
| Chapter notes and lessons | Notes Archive, Concept Legends | Status requires verification |
| Class 11 subject hub | Class 11 Hub | Status requires verification |
| Class 12 subject hub | Class 12 Hub | Status requires verification |
| Official syllabus view | Official Syllabus, Syllabus by Year | Status requires verification |
| Practical/lab manuals | Practical Manuals | Status requires verification |
| Formula sheets | Formulas | Status requires verification |

#### 2. Practice and questions
| Plain-language name | Old/internal name | Status |
|---|---|---|
| Practice question sets | rails / practice sets | Status requires verification |
| Past exam questions by year and subject | Past Year Questions (PYQs) | Status requires verification |
| Mock exams with timer | Mock Exams | Status requires verification |
| Quick revision checklists | Quick Revision | Status requires verification |
| Grammar practice (English) | chat/grammar | Status requires verification |

#### 3. AI study assistant — Veer
| Plain-language name | Old/internal name | Status |
|---|---|---|
| Ask Veer | AI Tutor | Status requires verification |
| Concept deep-dives | deep-dive | Status requires verification (if beta, label **Beta**) |
| Nepali-language help | chat/nepali | Status requires verification |
| Study history with Veer | AI History | Status requires verification |

#### 4. Tracking your progress
| Plain-language name | Old/internal name | Status |
|---|---|---|
| Study dashboard | Dashboard | Status requires verification |
| Study goals | Study Goals / Set Study Goals | Status requires verification |
| Weekly planner | Weekly Planner | Status requires verification |
| Review reminders (spaced practice) | Spaced Repetition (SRS) | Status requires verification |
| Study journal | Study Journal | Status requires verification |
| Streaks and badges | Streaks and Badges | Status requires verification |

#### 5. Exam preparation
| Plain-language name | Old/internal name | Status |
|---|---|---|
| Exam hub | Exam Hub | Status requires verification |
| NEB updates | NEB Updates | Status requires verification |
| Past questions with source details | PYQs | Status requires verification |

#### 6. Study settings and support
| Plain-language name | Old/internal name | Status |
|---|---|---|
| Offline study (where eligible) | Downloads / Offline Study | Status requires verification |
| Search everything | Search / Everything Index | Status requires verification |
| Help and feedback | Send Feedback, Help | Available |

### Internal/admin — never shown publicly
Admin flags, rate limits, spark limits, tier management, owner console. Remove from every public-facing list, sitemap entry, and search index. If any of these currently appear in a public features grid, delete the entry.

### Terminology replacements (site-wide)
| Internal term | Public replacement |
|---|---|
| sparks | study credits — but only on the Plan page; on study pages say "your Veer allowance for today" only if the plan page already defines it |
| rails | practice sets |
| consoles | tool pages / study tools |
| deep-dive | concept deep-dive (plain words: "a longer, step-by-step explanation") |
| unlocks | available with / included in |
| tiers / plans (in study pages) | View Plan link only |
| Owner (as customer plan) | delete — never a public plan |

---

## 4. Homepage rewrite

Structure: Announcement → Hero → Benefits → How it works → Sample lesson preview → Core tools → Student workflow → Parents → Independence & AI boundary → Final CTA → FAQ. One primary CTA (**Start studying free**), one secondary CTA (**Explore the syllabus**). Plan access appears once, as the single link **View Plan**. No creator name anywhere on this page.

```html
<!-- ANNOUNCEMENT / TRUST LINE -->
Independently built for NEB Class 11 and 12 students. Not affiliated with NEB or CDC.
<!-- If a real announcement exists (new subject, fixed issue), replace the line above for that week. -->

<!-- HERO -->
<h1>One calm place to learn, practise, and move forward.</h1>

<p>
  {{FINAL_BRAND_NAME}} organises Class 11 and Class 12 study the way the NEB
  curriculum does — subject by subject, unit by unit — so you spend less time
  searching and more time understanding.
</p>

[ Start studying free ]   [ Explore the syllabus ]

<p class="support-line">
  Physics · Chemistry · Biology · Mathematics · English · Nepali
</p>

<!-- THREE PRIMARY BENEFITS -->
<h2>Why students stay organised here</h2>

<h3>Study in curriculum order</h3>
<p>Chapters follow the official unit sequence, so you always know what comes next — no guessing what to study tonight.</p>

<h3>Practise on your own</h3>
<p>Work through questions by unit, check your steps, and see where you went wrong before the exam finds it for you.</p>

<h3>Get help that explains, not answers for you</h3>
<p>Veer, the AI study assistant, walks you through concepts step by step. You still do the thinking — Veer helps you see it clearly.</p>

<!-- HOW IT WORKS — 3 STEPS -->
<h2>How it works</h2>

<ol>
  <li><h3>Pick your class and subject</h3>
      <p>Choose Class 11 or 12, then the subject and unit you are studying right now.</p></li>
  <li><h3>Learn the concept</h3>
      <p>Read clear notes with worked examples, definitions and formulas in one place.</p></li>
  <li><h3>Practise and review</h3>
      <p>Attempt questions yourself, mark your mistakes, and revisit weak units before exams.</p></li>
</ol>

<!-- COMPLETE SAMPLE-LEARNING PREVIEW -->
<h2>See a full lesson before you sign up</h2>

<p>
  Every lesson follows the same structure, so nothing surprises you mid-chapter.
  Open the sample below to see exactly what a lesson looks like.
</p>

[ Open the sample lesson ]   <!-- links to one real, complete public lesson -->

<p>What you will see inside:</p>
<ul>
  <li>Key definitions and formulas for the unit</li>
  <li>Worked examples, step by step</li>
  <li>Practice questions with solutions you attempt first</li>
  <li>A short list of what to revise before moving on</li>
</ul>
<!-- ⚠️ UNVERIFIED: only publish the bullets that the sample lesson actually contains. Delete the rest. -->

<!-- CORE STUDY TOOLS -->
<h2>What is inside</h2>

<h3>Notes and lessons</h3>
<p>Chapter notes organised by unit, with worked examples.</p>

<h3>Practice questions</h3>
<p>Questions grouped by unit, with solutions you check after attempting.</p>

<h3>Past exam questions</h3>
<p>Previous NEB questions, labelled by exam, year, subject and unit.</p>

<h3>Ask Veer</h3>
<p>Step-by-step explanations when a concept will not settle. Veer is study support — it does not replace your own practice.</p>

<h3>Review reminders</h3>
<p>Gentle nudges to revisit units before you forget them.</p>
<!-- ⚠️ UNVERIFIED: publish only tools marked Available. Move anything Beta or Planned to the roadmap line below. -->
<p class="roadmap-line">
  Some tools are new or in progress — see <a href="/features">Features</a> for exact status.
</p>

<!-- STUDENT WORKFLOW -->
<h2>A realistic study week</h2>

<p>Here is how a Class 12 student might use {{FINAL_BRAND_NAME}} alongside school and tuition:</p>

<ol>
  <li><strong>After class (15 minutes):</strong> skim the matching unit notes so today's lecture settles.</li>
  <li><strong>Evening (45 minutes):</strong> work through the unit's practice questions without notes open.</li>
  <li><strong>Stuck on something?</strong> Ask Veer to explain the step you missed — then redo the question yourself.</li>
  <li><strong>Weekend:</strong> one timed mock section, then review every mistake in your journal.</li>
  <li><strong>Before exams:</strong> revision checklists unit by unit, plus past questions by year.</li>
</ol>

<!-- PARENT SECTION -->
<h2>For parents</h2>

<p>
  {{FINAL_BRAND_NAME}} is an independent study platform built for Nepal's NEB
  Class 11 and 12 curriculum. Materials are organised by subject and unit, AI is
  used only as a study assistant, and progress stays between you and your child.
</p>
<p>
  We do not promise grades or exam results. What we offer is structure: a clear
  order of study, honest practice, and transparent information about where our
  content comes from.
</p>

[ Read more for parents ]   <!-- links to /parents -->

<!-- INDEPENDENCE AND AI BOUNDARY -->
<h2>Two things we want to be clear about</h2>

<p>
  <strong>We are independent.</strong> {{FINAL_BRAND_NAME}} is not affiliated
  with, endorsed by, or authorised by NEB, CDC, or any government body. We follow
  the published curriculum; we are not part of it.
</p>
<p>
  <strong>Veer supports study, it does not replace it.</strong> Veer, the AI
  study assistant, can explain concepts and help you find your mistakes. It can
  make mistakes too — always check important answers against your textbook or
  teacher. It will not sit your exam for you, and using it well still requires
  your own thinking.
</p>

<!-- FINAL CTA -->
<h2>Start where you are</h2>

<p>Pick a subject, open a unit, and study the first chapter today. No payment needed to begin.</p>

[ Start studying free ]   [ Explore the syllabus ]

<p class="quiet-line">
  Curious about what is included? <a href="/plans">View Plan</a>
</p>

<!-- COMPACT FAQ -->
<h2>Common questions</h2>

<details>
  <summary>Is this an official NEB platform?</summary>
  <p>No. {{FINAL_BRAND_NAME}} is an independent study platform. We organise our
  materials around the NEB curriculum but are not affiliated with, endorsed by,
  or authorised by NEB, CDC, or any government body.</p>
</details>

<details>
  <summary>Which subjects are covered?</summary>
  <p>Physics, Chemistry, Biology, Mathematics, English, and Nepali for Class 11 and 12.
  <!-- ⚠️ UNVERIFIED: if chapter coverage differs by subject, say so, e.g. "availability varies by unit — each class page lists available chapters." --></p>
</details>

<details>
  <summary>What is Veer?</summary>
  <p>Veer is the AI study assistant. It explains concepts, works through examples
  with you, and helps you find mistakes in your reasoning. It is a study aid, not
  a substitute for your own work, and it can make mistakes.</p>
</details>

<details>
  <summary>Is it free to start?</summary>
  <p>Yes — you can create an account and start studying without paying.
  <a href="/plans">View Plan</a> for what each plan includes.</p>
</details>

<details>
  <summary>Is my content based on the official curriculum?</summary>
  <p>Our materials follow the published NEB curriculum structure. Every page shows
  its curriculum source and the date it was last reviewed. We are independent of
  NEB and CDC.</p>
</details>
```

### Copy notes
- The hero is one promise + one mechanism, nothing else. Feature lists belong in "What is inside" and `/features`.
- "No payment needed to begin" — ⚠️ **UNVERIFIED**: confirm the free tier actually permits study before publishing; otherwise change to "Create a free account to begin."
- The FAQ answers plan questions with the **View Plan** link only — no tiers, no prices on the homepage.
- `TierHomeRouter` currently swaps the homepage per plan tier (member/plus/pro/owner). For public consistency, the **public landing** must be identical for all visitors; tier-specific homes, if kept, must live behind sign-in only, and the Owner home must never be reachable or indexable publicly.
---

## 5. Class 11 and Class 12 landing pages

One reusable template, instantiated twice. No creator information on either page.

### Reusable structure

1. **Class introduction** — 2–3 sentences: who this page is for and how the material is organised.
2. **Six subjects** — grid of Physics, Chemistry, Biology, Mathematics, English, Nepali with available-chapter counts **only where verified**; otherwise "chapters listed below".
3. **Unit or chapter index** — the real table of contents, subject by subject, with a status marker per chapter: Available / Beta / Coming soon. Never imply complete coverage.
4. **What a lesson contains** — the fixed lesson anatomy (definitions, worked examples, practice questions, revision checklist).
5. **Public sample lesson** — link to one complete, genuinely public lesson.
6. **Worked-question preview** — one real worked question shown inline (question → attempt space → steps → answer), from a unit marked Available.
7. **Curriculum-source statement** — which curriculum document the units follow, linked.
8. **Last-reviewed date** — page-level field: "Content last reviewed: {{DATE}}".
9. **Correction-reporting link** — "Found an error? Report it" → report flow.
10. **CTA** — `Start studying free` (primary), `Explore the syllabus` (secondary).

### Final replacement copy — `/class-11`

```html
<h1>Class 11 — study the NEB curriculum in order</h1>

<p>
  Class 11 moves fast and everything builds on everything else. Here you will find
  notes, worked examples and practice questions for each subject, organised unit
  by unit so you always know where you are.
</p>

<h2>Six subjects, one place</h2>
<ul>
  <li>Physics</li>
  <li>Chemistry</li>
  <li>Biology</li>
  <li>Mathematics</li>
  <li>English</li>
  <li>Nepali</li>
</ul>

<h2>Chapters</h2>
<p>
  Each subject below lists its units in curriculum order. Chapters marked
  "Available" are ready to study now; "Coming soon" chapters are being prepared
  and are listed so you can see the full path.
</p>

<!-- Render the real index here from frontend/lib/core/syllabus.ts. Do not hard-code coverage. -->

<h2>What each lesson contains</h2>
<ul>
  <li>Clear explanations of the core concepts in the unit</li>
  <li>Key definitions and formulas</li>
  <li>Worked examples with each step shown</li>
  <li>Practice questions you attempt before checking solutions</li>
  <li>A short revision checklist for the unit</li>
</ul>

<h2>Try a lesson now</h2>
<p>See the full structure before creating an account:</p>
[ Open the sample lesson ]

<h2>See a worked question</h2>
<!-- Embed one real worked question from an Available unit:
     question → "Try it yourself" space → step-by-step solution → final answer. -->

<h2>Where our content comes from</h2>
<p>
  Units follow the published NEB curriculum for Class 11. We are an independent
  platform and are not affiliated with, endorsed by, or authorised by NEB, CDC,
  or any government body.
</p>
<p>Content last reviewed: {{DATE}}</p>
<p>Found an error? <a href="/report-error">Report it</a> — we fix reported errors and update the review date.</p>

[ Start studying free ]   [ Explore the syllabus ]
```

### Final replacement copy — `/class-12`

Same template with these substitutions:

- H1: `Class 12 — finish strong, in curriculum order`
- Intro paragraph:

```html
<p>
  Class 12 decides a lot, and time is short. Here you will find notes, worked
  examples and practice questions for each subject, organised unit by unit — plus
  past questions labelled by exam, year and unit so your revision matches how you
  will be tested.
</p>
```

- Curriculum-source line: "Units follow the published NEB curriculum for Class 12."

### Rules for both pages
- If a subject's chapter list is incomplete in the product, the index must show real status per chapter — never a fully "complete" list with hidden gaps.
- Past-question entries must carry: **exam name, year, subject, unit, source** (see the attribution template in Section 7).
- No plan tiers, no prices. One optional quiet line: `View Plan` linked at the bottom, allowed but not required.
- No creator name, no testimonials, no statistics.
---

## 6. Features page rewrite

Organised by **outcome stages**, not inventory. Each stage names only the features that serve it, with a status label. Public study features only — no owner/admin controls anywhere on this page.

```html
<h1>Features that follow how you actually study</h1>

<p>
  {{FINAL_BRAND_NAME}} is organised around six stages — the same stages you go
  through when preparing for any chapter or exam. Here is what is available at
  each stage, and what is still being built.
</p>

<p class="status-legend">
  <strong>Available</strong> — usable now · <strong>Beta</strong> — usable, still
  improving · <strong>Planned</strong> — not yet usable · Every item's status is
  honest; nothing here pretends to be finished when it is not.
</p>

<h2>1. Find the right chapter</h2>
<p>Know exactly where a topic lives and what to study next.</p>
<ul>
  <li>Subject and unit index for Class 11 and 12 — <em>Status requires verification</em></li>
  <li>Search across notes and topics — <em>Status requires verification</em></li>
  <li>Official syllabus view, in curriculum order — <em>Status requires verification</em></li>
</ul>

<h2>2. Understand the concept</h2>
<p>Read it once, understand it properly, with examples.</p>
<ul>
  <li>Chapter notes with key definitions and formulas — <em>Status requires verification</em></li>
  <li>Worked examples, step by step — <em>Status requires verification</em></li>
  <li>Formula sheets by subject — <em>Status requires verification</em></li>
  <li>Concept deep-dive explanations from Veer — <em>Beta / Status requires verification</em></li>
</ul>

<h2>3. Attempt questions independently</h2>
<p>Try first. Check after. That is how learning sticks.</p>
<ul>
  <li>Practice question sets by unit — <em>Status requires verification</em></li>
  <li>Past exam questions by year, subject and unit — <em>Status requires verification</em></li>
  <li>English grammar practice — <em>Status requires verification</em></li>
</ul>

<h2>4. Identify mistakes</h2>
<p>See not just <em>that</em> you were wrong, but <em>where</em> your reasoning slipped.</p>
<ul>
  <li>Solutions shown after you attempt — <em>Status requires verification</em></li>
  <li>Study journal for recording what tripped you up — <em>Status requires verification</em></li>
  <li>Veer explanations of a missed step — <em>Beta / Status requires verification</em></li>
</ul>

<h2>5. Review at the right time</h2>
<p>Revisit units just before you would otherwise forget them.</p>
<ul>
  <li>Spaced review reminders — <em>Status requires verification</em></li>
  <li>Weekly planner — <em>Status requires verification</em></li>
  <li>Quick revision checklists — <em>Status requires verification</em></li>
</ul>

<h2>6. Practise under exam conditions</h2>
<p>Timed practice, so exam pressure is familiar pressure.</p>
<ul>
  <li>Mock exams with a timer — <em>Status requires verification</em></li>
  <li>Past-paper practice sessions — <em>Status requires verification</em></li>
</ul>

<h2>What Veer can and cannot do</h2>
<p>
  Veer, the AI study assistant, explains concepts, works through examples with
  you, and helps you find mistakes. It can also make mistakes — always check
  important answers with your textbook or teacher. It does not write your exam
  answers for you, and it is not a substitute for your own practice.
</p>
[ Ask Veer ]

<h2>Coming next</h2>
<p>
  We publish what we are building and what is still in progress on our
  <a href="/changelog">changelog</a>. Nothing is quietly dropped or quietly
  overstated.
</p>

<p class="quiet-line">Want to see everything at once? <a href="/site-index">Site index</a></p>
<p class="quiet-line">
  <a href="/plans">View Plan</a> — one link, one page, all plan details.
</p>

[ Start studying free ]
```

### Rules
- Every ⚠️ *Status requires verification* must be resolved to Available / Beta / Planned before publish. The page must never ship with unverified labels.
- Remove promotional phrases that cannot be verified: "master every unit", "toppers' choice", "complete preparation", "guaranteed results", and any count of students, notes or questions that has not been measured.
- Entrance-exam tools (IOE/CEE) and general-knowledge features do not appear here. If they exist, they live in a clearly separated secondary area, labelled as beyond Class 11/12 scope.
---

## 7. Trust and content quality

### 7.1 Editorial policy (publish at `/editorial-policy`, linked from About and footer)

```markdown
# Editorial policy

Our promise is simple: say what we know, show where it came from, and fix what
is wrong.

**How content is created.** Study materials on {{FINAL_BRAND_NAME}} are written
and checked against the published NEB curriculum for each subject and class. AI
tools assist with drafting and explanation, but published content is reviewed by
a person before release.

**How content is reviewed.** Every lesson, question set and note page carries a
"last reviewed" date. When the curriculum changes, affected pages are re-checked
and the date is updated.

**How errors are handled.** Anyone can report an error from any content page.
We read every report, correct confirmed errors, and update the review date.
Reports about the same page are prioritised by how many students are affected
and how wrong the content is — a wrong formula outranks a typo.

**What we do not do.** We do not publish content we cannot source to the
curriculum, we do not inflate coverage ("complete syllabus") unless it is, and
we do not remove honest status labels to make the product look bigger.

**Corrections log.** Significant corrections are recorded on our changelog.
```

### 7.2 Curriculum-source policy (publish at `/curriculum-sources`)

```markdown
# Curriculum sources

Every unit of study on {{FINAL_BRAND_NAME}} is organised around the official
NEB curriculum for Class 11 and Class 12, published by the Curriculum
Development Centre (CDC).

For each subject we record:
- the curriculum document and year we aligned to,
- the unit structure we follow,
- the date we last checked our structure against the published curriculum.

You can see the current mapping on each class page: Class 11 and Class 12 list
their units in curriculum order with the source statement and review date.

We are an independent platform. We are not affiliated with, endorsed by, or
authorised by NEB, CDC, or any government body. Where we reproduce official
information (such as syllabus structure), we cite the official source.
Past exam questions are attributed to their exam, year and subject (see our
past-question attribution standard below).
```

### 7.3 AI-use statement (publish at `/ai-use`, linked from Ask Veer, About, Parents)

```markdown
# How we use AI

Veer is our AI study assistant. Here is exactly how AI is — and is not — used on
{{FINAL_BRAND_NAME}}.

**What AI does:**
- Explains concepts step by step when you ask.
- Works through examples alongside you.
- Helps you locate the step where your reasoning went wrong.
- Assists our team in drafting and organising study materials before human review.

**What AI does not do:**
- It does not replace your own thinking or practice.
- It does not guarantee correct answers — AI can make mistakes, so always check
  important answers against your textbook, teacher, or past mark schemes.
- It is not used to generate published lesson content without human review.
- It does not promise grades, results, or exam outcomes.

**Our boundary:** Veer is study support. If you use Veer to shortcut practice,
you are only shortchanging yourself — the exam will not have Veer next to you.
```

### 7.4 Error-reporting process (publish at `/report-error`, linked from every content page)

```markdown
# Report an error

Found something wrong — a formula, an answer, a chapter mapping, a broken page?
Tell us. You do not need an account to report.

**What to include (the form asks for these):**
1. Link or location of the page
2. What is wrong
3. What it should say (if you know)
4. Your source, if you used one (textbook, teacher, mark scheme)

**What happens next:**
- We confirm receipt immediately on screen.
- We review reports in order of severity: wrong content first, unclear content
  second, typos third.
- Confirmed errors are corrected and the page's "last reviewed" date is updated.
- You do not receive personal follow-up unless you leave an email — reports are
  handled without needing your identity.
```

### 7.5 Past-question attribution template

Every past-question item must display all five fields; nothing is published with fewer.

```
Exam:      NEB Board Examination (Class 12)          ← exact exam name
Year:      2080 BS (2023 AD)                          ← both calendars where known
Subject:   Physics                                    ← subject name
Unit:      Unit 7 — Electromagnetism                  ← unit name + number
Source:    NEB question paper, 2080, set A            ← where the question came from
```

Rules:
- If the set or variant is unknown, write "set unknown" — never guess.
- If the source is a compiled book or collection rather than the original paper, name that book, and say so: "Source: compiled via [book name], originally NEB 2080."
- If the year is unknown, the question does not publish until the year is verified.

### 7.6 Last-reviewed label

Standard component on every content page, one visual style:

```
Content last reviewed: 15 January 2025 · Curriculum: NEB Class 12 Physics ·
Found an error? Report it
```

- The date is the last human review of the *content*, not a build or deploy date.
- If a page has never been reviewed, it does not ship. Review first, then publish.

### 7.7 Independence disclaimer

Visible and clear, without dominating every page. Implementation:

- **Full statement** on: homepage (dedicated section — see Section 4), About, curriculum-sources page, plan page, and in the footer.
- **One-line version** on: every class page, content pages footer area, Ask Veer.

```markdown
# Full version
{{FINAL_BRAND_NAME}} is an independent study platform. It is not affiliated
with, endorsed by, or authorised by the National Examination Board (NEB), the
Curriculum Development Centre (CDC), or any government body. We organise our
materials around the published NEB curriculum, but all content decisions,
editorial choices and responsibility for accuracy are our own.

# One-line version (content pages)
Independent platform — not affiliated with or endorsed by NEB or CDC.
```

### 7.8 Trust rule

The creator's identity is **not** presented as evidence of accuracy. No page says "created by an expert", "by a topper", or similar. Trust comes from three visible things: **sources** (curriculum mapping), **review dates**, and the **correction process**. All three are linked from the footer and About.
---

## 8. Parent section

Publish at `/parents` (page exists; this is the rewrite) and summarise in the homepage parent block (Section 4). Plain language throughout — no internal feature names.

```html
<h1>For parents</h1>

<p>
  You want to know what your child is using, whether it is trustworthy, and what
  it costs. Here are straight answers.
</p>

<h2>What this platform is</h2>
<p>
  {{FINAL_BRAND_NAME}} is an independent study platform for NEB Class 11 and 12
  students in Nepal. It brings notes, worked examples, practice questions and
  past exam questions together in one place, organised in the same order as the
  official curriculum — so study time goes into learning, not searching.
</p>

<h2>How study materials are organised</h2>
<p>
  Materials follow the official NEB curriculum structure: subject, then unit,
  then chapter. Each lesson explains the core concepts, shows worked examples,
  and provides practice questions your child attempts before checking solutions.
  Every content page shows the date it was last reviewed.
</p>

<h2>How AI is used</h2>
<p>
  Veer, our AI study assistant, explains concepts step by step and helps
  students find mistakes in their reasoning. It is study support, not a
  shortcut: it does not write exam answers for students, and it can make
  mistakes, so we teach students to verify important answers with textbooks and
  teachers. Published study materials are reviewed by a person before release.
</p>
<p><a href="/ai-use">Read our full AI-use statement</a></p>

<h2>What progress information is available</h2>
<p>
  ⚠️ UNVERIFIED — confirm exactly what parents/students can see before publishing
  this list; keep only what exists:
</p>
<!-- <ul>
  <li>Which units have been studied and practised</li>
  <li>Practice and mock-exam results over time</li>
  <li>Revision reminders and study streaks</li>
</ul>
<p>Progress belongs to your child's account. There is no separate parent
monitoring dashboard at this time.</p> -->

<h2>What we do not promise</h2>
<ul>
  <li>We do not promise grades, exam results, or admissions.</li>
  <li>We are independent — not affiliated with, endorsed by, or authorised by
      NEB, CDC, or any government body.</li>
  <li>We do not claim complete syllabus coverage where chapters are still being
      prepared; each class page lists exactly what is available.</li>
  <li>We do not publish student testimonials or result statistics, so you will
      not find them here.</li>
</ul>

<h2>Costs and plans</h2>
<p>
  Starting is free. Details of what each plan includes are on one page:
</p>
[ View Plan ]

<h2>If you have a concern</h2>
<p>
  Report an error or concern directly — about content, AI behaviour, or your
  child's experience. We read every report.
</p>
[ Report a concern ]
```

---

## 9. Microcopy cleanup

Every message states **what happened** and **what to do next**. Plan-related actions use only the **View Plan** link. Buttons in `[brackets]`.

| Situation | Replacement copy |
|---|---|
| **Sign up** | Button: `[Create free account]` · Heading: "Create your free account" · Helper: "Start with Class 11 or 12 — no payment needed to begin." ⚠️ UNVERIFIED: confirm free-start claim. |
| **Sign in** | Button: `[Sign in]` · Heading: "Welcome back" · Helper: "Sign in to continue where you left off." · Empty-field error: "Enter your email to sign in." |
| **Disabled feature** | "This tool is switched off right now while we improve it. Check <a>What's New</a> for updates, or continue with your <a>current unit</a>." |
| **Plan-required feature** | "This feature is part of a paid plan. You can see what each plan includes on one page. [View Plan]" |
| **AI credit limit reached** | "You have used today's Veer allowance. Your allowance resets tomorrow. You can keep studying notes and practice questions in the meantime, or [View Plan] for a larger allowance." |
| **Content access required** | "This chapter is not open on your current plan. [View Plan] · Or continue with an <a>available chapter</a>." |
| **Feature coming soon** | "We are still building this. It will appear here when it is ready — nothing is behind schedule announcements you need to track. See <a>What's New</a> for progress." |
| **Empty study history** | "Nothing here yet — and that is fine. Open a unit in <a>Class 11</a> or <a>Class 12</a>, and your study history will start filling in." |
| **Error report submitted** | "Thank you — your report has reached us. We review reports by severity: wrong content first, typos last. If the error is confirmed, the page's review date will be updated. You do not need to do anything else." |
| **AI answer warning** (shown under every Veer answer) | "Veer can make mistakes. Check important answers against your textbook or teacher." |
| **Offline eligibility** | "Offline study is available on some plans. [View Plan] · Until then, everything works normally while you are online." |
| **Mock exam start** | Button: `[Start mock exam]` · Pre-start screen: "This is a timed practice exam. Once you start, the timer runs without pausing. You will see your results and full solutions at the end. Attempt it like the real thing — no notes." · Secondary: `[Cancel]` |
| **Delete account confirmation** | Heading: "Delete your account?" · Body: "This removes your account, study history and saved work. This cannot be undone." · Buttons: `[Delete my account permanently]` · `[Keep my account]` · (Typed-confirmation if data is significant: 'Type DELETE to confirm.') |

**Global rules applied above**
- Never expose plan tier names, prices or credit numbers inside a message body — always the **View Plan** link.
- "Owner" never appears in any of these messages.
- Every disabled/planned/locked state offers at least one *available* alternative path, so a student is never dead-ended.
---

## 10. Footer

Compact, creator section visually small and placed **below** the main product and support links. Social links appear **immediately after the short creator intro**, as labelled text links — only the four links already verified in `frontend/lib/core/social-links.ts` (Facebook, Instagram, TikTok, Telegram). **No invented profiles** — do not add YouTube, LinkedIn, GitHub or a personal website until the owner supplies and verifies them.

```html
<footer>

  <!-- Row 1 — product -->
  <div class="footer-product">
    <div class="footer-brand">
      <img src="logo.svg" alt="{{FINAL_BRAND_NAME}} logo" width="28" height="28">
      <span class="brand-name">{{FINAL_BRAND_NAME}}</span>
    </div>
    <p>
      An independent, syllabus-first learning environment for NEB Class 11 and
      12 students.
    </p>
  </div>

  <!-- Row 2 — link columns -->
  <div class="footer-columns">

    <div class="footer-col">
      <h3>Study</h3>
      <ul>
        <li><a href="/class-11">Class 11</a></li>
        <li><a href="/class-12">Class 12</a></li>
        <li><a href="/features">Features</a></li>
        <li><a href="/ask-veer">Ask Veer</a></li>
        <li><a href="/plans">View Plan</a></li>
      </ul>
    </div>

    <div class="footer-col">
      <h3>Help</h3>
      <ul>
        <li><a href="/help">Help centre</a></li>
        <li><a href="/editorial-policy">Editorial policy</a></li>
        <li><a href="/curriculum-sources">Curriculum sources</a></li>
        <li><a href="/report-error">Report an error</a></li>
        <li><a href="/contact">Contact</a></li>
      </ul>
    </div>

    <div class="footer-col">
      <h3>Legal</h3>
      <ul>
        <li><a href="/legal/privacy">Privacy</a></li>
        <li><a href="/legal/terms">Terms</a></li>
      </ul>
    </div>

  </div>

  <!-- Row 3 — independence statement -->
  <div class="footer-independence">
    <p>
      {{FINAL_BRAND_NAME}} is an independent study platform. It is not
      affiliated with, endorsed by, or authorised by NEB, CDC, or any government
      body.
    </p>
  </div>

  <!-- Row 4 — creator (visually small, below all product/support links) -->
  <div class="footer-creator">
    <p class="creator-line">Creator &amp; Owner — Ravikisan Shah</p>
    <p class="creator-intro">
      Ravikisan Shah built {{FINAL_BRAND_NAME}} to give NEB Class 11 and 12
      students one calm, organised place to study. He continues to maintain the
      platform and review its study materials.
    </p>

    <p class="find-us-label">Find us on</p>
    <ul class="social-links">
      <li><a href="https://www.facebook.com/Ravikishan.Shah.777" rel="noopener noreferrer">Facebook</a></li>
      <li><a href="https://www.instagram.com/___unxknown___player" rel="noopener noreferrer">Instagram</a></li>
      <li><a href="https://www.tiktok.com/@wx___unknown" rel="noopener noreferrer">TikTok</a></li>
      <li><a href="https://t.me/ravikisan01" rel="noopener noreferrer">Telegram</a></li>
    </ul>
  </div>

  <!-- Row 5 — copyright -->
  <p class="footer-copyright">© {{YEAR}} {{FINAL_BRAND_NAME}}</p>

</footer>
```

### Creator intro rules
- Exactly two sentences, factual, modest: who built it, and what they do now. No qualifications, results, or authority claims.
- The four social links sit directly under the intro, as clear text labels (not icons-only), opening in a new tab with `rel="noopener noreferrer"`.
- If the owner later verifies YouTube / LinkedIn / GitHub / a personal site, append them in the same list. Until then, omit — never invent.
- Remove the label "Identify us on our social accounts" comment/icon-only pattern from the current `public-footer.tsx` in favour of the labelled list above.
---

## 11. SEO and accessibility

### Page titles and meta descriptions

| Page | Title (≤60 chars) | Meta description (≤155 chars) |
|---|---|---|
| Home | `{{FINAL_BRAND_NAME}} — NEB Class 11 & 12 Study Platform` | "An independent study platform for NEB Class 11 and 12 students in Nepal. Notes, practice questions and past papers, organised in curriculum order." |
| Class 11 | `NEB Class 11 Notes & Practice — {{FINAL_BRAND_NAME}}` | "Class 11 notes, worked examples and practice questions for Physics, Chemistry, Biology, Mathematics, English and Nepali — organised by NEB unit." |
| Class 12 | `NEB Class 12 Notes & Practice — {{FINAL_BRAND_NAME}}` | "Class 12 notes, practice questions and past NEB questions by year and unit. Independent, curriculum-organised study for Class 12 students in Nepal." |
| Features | `Features — {{FINAL_BRAND_NAME}}` | "See how {{FINAL_BRAND_NAME}} supports every stage of studying: finding chapters, understanding concepts, practising, and revising — with honest status labels." |
| Parents | `For Parents — {{FINAL_BRAND_NAME}}` | "What the platform is, how AI is used, what progress your child can see, and what we do not promise. Straight answers for parents of NEB students." |

- No "official NEB platform" wording anywhere. The word "official" is used only about NEB's own documents ("official curriculum", "official syllabus").
- No creator name in titles or meta descriptions.

### Recommended H1 per page (one H1 per page, no exceptions)

| Page | H1 |
|---|---|
| Home | One calm place to learn, practise, and move forward. |
| Class 11 | Class 11 — study the NEB curriculum in order |
| Class 12 | Class 12 — finish strong, in curriculum order |
| Features | Features that follow how you actually study |
| Ask Veer | Meet Veer, your AI study assistant |
| About | About {{FINAL_BRAND_NAME}} |
| Parents | For parents |
| Plan page | Plans and pricing |

### Image alt-text rules
1. Every content image gets alt text describing what it shows: "Free-body diagram of a block on an inclined plane" — not "image", "diagram", "physics2.png".
2. Decorative shapes and icons get `alt=""` (empty), never a filename.
3. Icons that are the only content of a link get a text label via `aria-label` **and** a visible label (current social-icon-only footer fails this — fixed in Section 10).
4. Screenshots of the app describe what the student sees and does: "Lesson page showing definitions, then a worked example with four steps".
5. No alt text contains student names, plan names, or marketing claims.

### Heading hierarchy rules
- Exactly one H1 per page, matching the table above.
- H2 for major sections, H3 inside them; never skip a level (H2 → H4).
- Headings are concrete ("Practice questions by unit"), not clever ("Level up your prep").
- FAQ questions are real `<summary>`/heading elements, not bold text.

### Link-label rules
1. Labels describe the destination: "Open the sample lesson", not "click here" or "learn more".
2. **View Plan** is the only label for the plan page, everywhere, including microcopy.
3. Plan links never carry tier names: not "Upgrade to Pro", just "View Plan".
4. External links (social) open in a new tab with `rel="noopener noreferrer"` and are labelled with the platform name.
5. No link says "Verner" or uses internal terms (sparks, rails, consoles).

### Font recommendation for interface text
- Use a single humanist sans-serif family for **all** interface text: **Inter** (free, excellent for UI, strong Nepali-adjacent rendering with proper fallbacks) or the system stack `-apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif`.
- For **Nepali (Devanagari) text**, ensure the stack falls back to a proper Devanagari face: add `"Noto Sans Devanagari"` before generic `sans-serif`.
- **Mathematical fonts must not be used for interface text.** Serif math faces (Cambria Math, STIX, KaTeX fonts) are reserved for rendered equations inside content only. Currently math-styled type appearing in buttons/labels, if present, must move to the UI font.

### Rendering mathematical notation
- Render equations with **KaTeX** (fast, static, accessible) — not with images, and not with math fonts applied to regular text.
- Use MathML output alongside HTML output (`output: "htmlAndMathML"`) so screen readers read equations correctly.
- Inline math in notes uses `$...$`; display equations use `$$...$$`, centred, never breaking mid-line on mobile.
- Every formula in a lesson also appears in plain text in the key-formulas list, so it survives copy-paste and screen readers.
- Do not set body copy, buttons, navigation or headings in KaTeX/STIX/Cambria Math faces.

---

## 12. Implementation priorities

| # | Problem | Recommended change | Severity | Expected user benefit | Effort | Owner | Acceptance criterion |
|---|---|---|---|---|---|---|---|
| 1 | Four competing names ("Ravikisan's Platform", Verner, Veer, descriptive title) | Adopt Section 1 architecture; replace all name instances; change `/` metadata title | Critical | Students recognise one brand; search results match the product | Medium | Content + Development | Zero occurrences of "Ravikisan's Platform" or "Verner" in user-visible text or metadata; browser title on `/` matches Section 11 |
| 2 | Creator name appears in hero/nav/features | Restrict creator to footer only; delete name from all listed surfaces | Critical | Positioning focuses on the product, not a person | Medium | Content + Development | Creator name appears only in footer creator block (automated grep of rendered pages passes) |
| 3 | "Owner" exposed as a customer plan | Remove Owner from all public/customer plan surfaces; keep internal admin behind auth | Critical | No confusion about what students can buy; admin never publicly visible | Medium | Development | No public route or copy lists an Owner plan; `/admin/*` not in sitemap and requires auth |
| 4 | Plan terminology in navigation and study pages | Single "View Plan" nav link; remove tiers/prices/credit counters from public surfaces | Critical | Students stay focused on learning; plan info has one home | Small | Content + Development | Navigation shows exactly one "View Plan" link; no tier names or prices outside `/plans` |
| 5 | Homepage has too many promises and CTAs | Ship Section 4 rewrite: one hero promise, one primary + one secondary CTA, no plan cards | High | Visitors understand the product in under 10 seconds and know what to click | Large | Content + Design | Homepage contains exactly one "Start studying free" primary CTA style and no plan-comparison section |
| 6 | Class 11/12 pages lack useful index content | Implement Section 5 template with real syllabus-driven chapter index and statuses | High | Students find their chapter immediately; coverage is honest | Large | Development + Academic review | Both pages render a real unit index from `syllabus.ts` with per-chapter status and review date |
| 7 | Available/planned features mixed; unverified claims ("master every unit") | Apply Section 3 status legend; resolve every "Status requires verification" before publish; delete unverifiable claims | High | No false expectations; trust built on honesty | Medium | Academic review + Content | Features page ships with zero "Status requires verification" labels and zero unverifiable claims |
| 8 | Internal terms unexplained (sparks, rails, consoles, deep-dive, unlocks) | Apply Section 3 terminology table site-wide | High | Students and parents understand what they are reading | Medium | Content | Automated search finds no unexplained internal terms in public copy |
| 9 | Public pages lack editorial/correction trust signals | Publish Section 7 policies; add last-reviewed component and report link to every content page | High | Parents and students can verify quality themselves | Medium | Content + Development | Every content page shows review date + curriculum source + report link; all policy pages live |
| 10 | Past questions lack exam/year/subject/unit/source metadata | Enforce Section 7.5 five-field template; block publishing without it | High | Students can cite and revise by exact paper; source transparency | Large | Academic review + Development | Every published past question renders all five fields; items missing a field are unpublished |
| 11 | Parent messaging weak | Ship Section 8 parents page + homepage parent block | Medium | Parents can answer "is this safe and honest?" in 3 minutes | Medium | Content | `/parents` contains all seven required blocks; links only "View Plan" for costs |
| 12 | Scope diluted by IOE/CEE/Loksewa/general-knowledge | Move to secondary navigation/footer; keep primary journey Class 11/12 only | Medium | Clear product identity; nav stays scannable | Small | Content + Design | Primary nav has ≤7 items per Section 2; entrance-prep content reachable only from secondary area |
| 13 | Feature duplication and poor grouping | Enforce six-category, single-membership grouping (Section 3) | Medium | Features page is readable and complete without repetition | Medium | Content | No feature appears in two categories; no admin feature in public lists |
| 14 | Dead-end states and inconsistent microcopy | Implement Section 9 message set | Medium | Every blocked state tells students what to do next | Medium | Content + Development | All 13 microcopy situations use the approved text; no plan details inside messages |
| 15 | Footer: icon-only social links, no creator structure | Implement Section 10 footer: labelled links after creator intro | Medium | Accessibility and clarity; creator info in the right place | Small | Development | Footer matches Section 10 exactly; social links are labelled text and sit under "Find us on" |
| 16 | Math fonts possibly used in UI | Enforce UI font stack + KaTeX for equations (Section 11) | Medium | Consistent, readable interface; accessible equations | Medium | Design + Development | No KaTeX/STIX/Cambria Math in UI elements; equations render via KaTeX with MathML |
| 17 | SEO titles/meta creator-branded or missing | Implement Section 11 titles, descriptions, H1s | Medium | Correct search results; no implied government affiliation | Small | Content + Development | All five pages have the specified title/description/H1; no "official NEB platform" wording |
| 18 | Accessibility gaps (alt text, heading levels, link labels) | Apply Section 11 rules; audit with automated checker | Medium | Screen-reader users and all students navigate correctly | Medium | Design + Development | Zero empty-named link icons; one H1 per page; no skipped heading levels in an axe audit |

---

## Pre-marketing gate: the ten changes to complete first

Do not start any paid marketing campaign until all ten are live and verified:

1. **One brand name everywhere** — "Ravikisan's Platform", "Verner" and mixed naming are fully retired (items 1, 2).
2. **"Owner" removed from all public plan surfaces** and admin routes locked away from public indexing (item 3).
3. **Single "View Plan" navigation link** with no tiers, prices or credit details in nav or homepage (item 4).
4. **New homepage shipped** per Section 4 — one promise, two CTAs, no plan-comparison section (item 5).
5. **Class 11 and Class 12 pages rebuilt** with real chapter indexes, statuses, review dates and sample lessons (item 6).
6. **Every feature status verified** and labelled Available/Beta/Planned; all "Status requires verification" resolved; unverifiable claims deleted (item 7).
7. **Trust pages live**: editorial policy, curriculum sources, AI-use statement, error-reporting flow, independence disclaimer — linked from footer and every content page (item 9).
8. **Past-question metadata complete**: no past question is publicly reachable without exam/year/subject/unit/source (item 10).
9. **Footer rebuilt per Section 10**, including "Creator & Owner — Ravikisan Shah", the two-sentence intro, and only the four verified social links after it (item 15).
10. **Internal terminology eliminated** from all public copy (sparks, rails, consoles, deep-dive, unlocks) and microcopy set implemented (items 8, 14).

---

*End of package. All copy marked ⚠️ UNVERIFIED requires confirmation from the platform owner or academic review before publishing. No social links, statistics, testimonials, qualifications or prices have been invented in this document.*
