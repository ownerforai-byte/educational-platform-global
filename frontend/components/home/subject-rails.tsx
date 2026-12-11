"use client";

import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Compass, Lightbulb, Pause, Play, Zap } from "lucide-react";
import {
  HOME_SUBJECT_RAILS,
  resolveRailIcon,
  type HomeSubjectRail,
  type HomeSubjectSlide,
  type SubjectSlideFigure,
} from "@/lib/home-subject-slides";
import { prepareRailFigure } from "@/lib/rail-figures";
import {
  RAIL_IDLE_RESUME_MS,
  freezeTrack,
  isRailFlick,
  normalizeRailOffset,
  railFlickTarget,
  resumeTrackFromFreeze,
} from "@/lib/rail-motion";

/**
 * The six continuous subject rails (owner request 2026-10-05).
 *
 * Motion model — pure CSS, no scroll listeners:
 *   • each rail is a `<ul>` holding the slide set twice; the track animates
 *     `translateX(0 → -50%)`, so a slide travels all the way through the right
 *     edge, off the left edge, and the copy behind it takes over with no cut;
 *   • every rail carries its own **Pause / Play** switch in its heading — the
 *     six are independent (`aria-pressed` mirrors the state), so one subject can
 *     hold still while the other five keep moving;
 *   • hovering or keyboard-focusing a rail pauses just that rail;
 *   • an IntersectionObserver freezes rails that scrolled out of view, so six
 *     infinite animations never burn battery off-screen;
 *   • `prefers-reduced-motion` disables the animation entirely and the viewport
 *     becomes a normal horizontal scroller (see globals.css).
 */

type Props = {
  /** Real counts keyed by `statKey` (see home-subject-slides.ts). */
  stats?: Record<string, string>;
  /**
   * Rails to stream — the server wrapper merges agent-authored corpus cards
   * into HOME_SUBJECT_RAILS and passes the result. Defaults to the built-in
   * rails so the component also renders standalone (tests, previews).
   */
  rails?: HomeSubjectRail[];
};

export function SubjectRails({
  stats = {},
  rails = HOME_SUBJECT_RAILS,
}: Props) {
  const totalSlides = rails.reduce((n, rail) => n + rail.slides.length, 0);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;

    const viewports =
      root.querySelectorAll<HTMLElement>(".subject-rail-viewport");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle(
            "is-rail-offscreen",
            !entry.isIntersecting,
          );
        }
      },
      { rootMargin: "160px 0px" },
    );
    viewports.forEach((viewport) => observer.observe(viewport));
    return () => observer.disconnect();
  }, []);

  /* Swipe / drag to browse a rail by hand (owner request 2026-10-06).

     A slow drag scrubs the stream freely; a quick FLICK steps exactly one card
     from the nearest card boundary, so a swipe reliably shows the previous
     (swipe right) or next (swipe left) card. Releasing leaves the rail HELD
     exactly where the reader dropped it — it keeps that position while they
     read — and the cycle only continues once BOTH halves of the owner's rule
     are met: RAIL_IDLE_RESUME_MS with no further interaction on that rail, AND
     the reader has moved outside that rail's area (a click outside, or simply
     no longer hovering it, so the rail can never stay frozen forever). A click
     outside before the 3 s are up arms the resume for the 3 s mark, so the
     cycle always comes back in phase. The rail's own Pause switch still
     overrides all of it and holds until Play. The click that ends a real drag
     is swallowed so a card link never fires, and a mostly-vertical gesture is
     left alone as a page scroll instead of hijacking it as a swipe.
     Reduced-motion readers get the native horizontal scroller instead, so no
     drag handling is attached for them. */
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const cleanups: (() => void)[] = [];
    root
      .querySelectorAll<HTMLElement>(".subject-rail-viewport")
      .forEach((viewport) => {
        const track = viewport.querySelector<HTMLElement>(".subject-rail-track");
        if (!track) return;

        const section = track.closest("section");

        let activePointer = -1;
        let dragging = false;
        let suppressClick = false;
        let startX = 0;
        let startY = 0;
        let startTx = 0;
        let lastTx = 0;
        let dragStartAt = 0;
        /* Held by hand: frozen where the reader left it, waiting for the
           "3 s untouched AND outside its area" rule to give it back to the
           loop. `clickedOutside` is the second half of that rule. */
        let held = false;
        let clickedOutside = false;
        let resumeTimer = 0;
        let lastInteraction = 0;

        const readTx = (): number => {
          const value = getComputedStyle(track).transform;
          if (!value || value === "none") return 0;
          try {
            const matrix = new DOMMatrixReadOnly(value);
            return Number.isFinite(matrix.m41) ? matrix.m41 : 0;
          } catch {
            return 0;
          }
        };
        const buttonPaused = (): boolean =>
          section?.classList.contains("subject-rail-paused") ?? false;
        /** Width of one card step (card + its own margin) straight from the DOM. */
        const cardStep = (): number => {
          const first = track.children[0] as HTMLElement | undefined;
          const second = track.children[1] as HTMLElement | undefined;
          if (!first || !second) return 0;
          return second.offsetLeft - first.offsetLeft;
        };

        const clearResumeTimer = () => {
          if (resumeTimer) window.clearTimeout(resumeTimer);
          resumeTimer = 0;
        };
        /** Continue the cycle from where the rail was frozen (in phase). */
        const release = () => {
          if (!held || buttonPaused()) return;
          held = false;
          clickedOutside = false;
          clearResumeTimer();
          resumeTrackFromFreeze(track);
        };
        /**
         * (Re)arm the idle half of the rule. When it fires the rail resumes
         * only if the reader has also left its area — a click outside, or the
         * pointer no longer hovering it (which the CSS hover pause would hold
         * anyway) — so the cycle continues without ever trapping the rail.
         */
        const armResumeTimer = () => {
          clearResumeTimer();
          const wait = Math.max(
            0,
            RAIL_IDLE_RESUME_MS - (Date.now() - lastInteraction),
          );
          resumeTimer = window.setTimeout(() => {
            resumeTimer = 0;
            let stillHovering = false;
            try {
              stillHovering = section?.matches(":hover") ?? false;
            } catch {
              /* engines without :hover in matches() — treat it as not hovered */
            }
            if (clickedOutside || !stillHovering) release();
          }, wait);
        };
        /** Take the rail by hand: freeze it here and start the resume rule. */
        const hold = () => {
          if (held || buttonPaused()) return;
          held = true;
          clickedOutside = false;
          lastInteraction = Date.now();
          freezeTrack(track, readTx());
          armResumeTimer();
        };
        /** Any interaction with this rail restarts the 3 s idle countdown. */
        const noteInteraction = () => {
          lastInteraction = Date.now();
          clickedOutside = false;
          if (held) armResumeTimer();
        };

        /* The "clicked outside its area" half of the resume rule: a click
           anywhere outside this rail's <section> tells the rail the reader is
           done with it. Clicking inside only restarts the 3 s countdown. */
        const onDocumentPointerDown = (event: Event) => {
          if (!held) return;
          if (section?.contains(event.target as Node)) {
            noteInteraction();
            return;
          }
          clickedOutside = true;
          if (Date.now() - lastInteraction >= RAIL_IDLE_RESUME_MS) release();
          else armResumeTimer();
        };

        const onPointerDown = (event: PointerEvent) => {
          if (!event.isPrimary || activePointer !== -1) return;
          activePointer = event.pointerId;
          dragging = false;
          suppressClick = false;
          startX = event.clientX;
          startY = event.clientY;
          dragStartAt = Date.now();
          // Read the live position BEFORE the animation is frozen: a running or
          // paused CSS animation overrides inline styles, so this order is what
          // keeps the grab from jumping.
          startTx = readTx();
          lastTx = startTx;
          noteInteraction();
        };
        const onPointerMove = (event: PointerEvent) => {
          if (event.pointerId !== activePointer) return;
          const dx = event.clientX - startX;
          const dy = event.clientY - startY;
          if (!dragging) {
            // Horizontal intent only — a mostly-vertical gesture stays a page
            // scroll rather than being hijacked into a rail swipe.
            if (Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(dy)) return;
            dragging = true;
            hold();
            try {
              viewport.setPointerCapture(event.pointerId);
            } catch {
              /* pointer already released — the up handler no-ops */
            }
            viewport.dataset.dragging = "true";
          }
          lastTx = normalizeRailOffset(startTx + dx, track.scrollWidth / 2);
          track.style.transform = `translate3d(${lastTx}px, 0, 0)`;
        };
        const endDrag = (event: PointerEvent) => {
          if (event.pointerId !== activePointer) return;
          activePointer = -1;
          if (!dragging) return;
          dragging = false;
          delete viewport.dataset.dragging;
          suppressClick = true;
          window.setTimeout(() => {
            suppressClick = false;
          }, 0);
          const dx = lastTx - startTx;
          // A quick flick means "one card": step to the previous (right) or
          // next (left) card from the nearest boundary instead of leaving the
          // reader wherever the finger happened to stop.
          if (isRailFlick(dx, Date.now() - dragStartAt)) {
            lastTx = railFlickTarget(
              lastTx,
              cardStep(),
              dx,
              track.scrollWidth / 2,
            );
          }
          // Button-paused: hold exactly where dropped; the Pause switch is then
          // the only thing that starts it again (see the Pause switch below).
          if (buttonPaused()) {
            freezeTrack(track, lastTx);
            return;
          }
          // Hand-held: stay exactly here until the resume rule is satisfied.
          lastInteraction = Date.now();
          freezeTrack(track, lastTx);
          armResumeTimer();
        };
        const onClickCapture = (event: MouseEvent) => {
          if (!suppressClick) return;
          suppressClick = false;
          event.preventDefault();
          event.stopPropagation();
        };

        viewport.addEventListener("pointerdown", onPointerDown);
        viewport.addEventListener("pointermove", onPointerMove);
        viewport.addEventListener("pointerup", endDrag);
        viewport.addEventListener("pointercancel", endDrag);
        viewport.addEventListener("click", onClickCapture, true);
        document.addEventListener("pointerdown", onDocumentPointerDown, true);
        cleanups.push(() => {
          viewport.removeEventListener("pointerdown", onPointerDown);
          viewport.removeEventListener("pointermove", onPointerMove);
          viewport.removeEventListener("pointerup", endDrag);
          viewport.removeEventListener("pointercancel", endDrag);
          viewport.removeEventListener("click", onClickCapture, true);
          document.removeEventListener("pointerdown", onDocumentPointerDown, true);
          clearResumeTimer();
        });
      });
    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <div ref={rootRef}>
      <div className="mx-auto mt-7 max-w-6xl px-4">
        <p className="text-xs leading-relaxed text-muted-foreground">
          Six rails, {totalSlides} cards and unit dividers — each one drifts left on its own and
          loops forever, carrying only its own subject&apos;s knowledge, grouped
          by syllabus unit so a unit&apos;s cards always travel together behind
          their divider. Cards
          are wide on purpose: concept, formula, conditions, special cases, a
          worked example, the limitation, the full derivation, the shortcut and
          the board question, in that order — and wherever a row needs a
          picture, the diagram is drawn in a rectangular box right under that
          row, at the concept it explains. Swipe a rail left or right (or flick
          it) to step to the next or the previous card; it then holds that spot
          while you read, and picks its cycle back up once you have been away
          from it for three seconds and clicked outside it. Hover a rail to
          hold it, drag it slowly to scrub the stream by hand, or use the pause
          switch in any rail&apos;s heading: the six are independent, so Physics
          can keep moving while Chemistry stops.
        </p>
      </div>

      <div className="mt-6 space-y-9">
        {rails.map((rail) => (
          <SubjectRailSection key={rail.slug} rail={rail} stats={stats} />
        ))}
      </div>
    </div>
  );
}

function SubjectRailSection({
  rail,
  stats,
}: {
  rail: HomeSubjectRail;
  stats: Record<string, string>;
}) {
  // Independent per-rail on/off — pausing one rail never touches the other five.
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const Icon = resolveRailIcon(rail.icon);

  return (
    <section
      ref={sectionRef}
      aria-label={`${rail.name} — continuous knowledge slides`}
      className={paused ? "subject-rail-paused" : undefined}
    >
      {/* Rail heading */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${rail.accent.soft} ${rail.accent.icon}`}
          >
            <Icon className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h3 className="text-lg font-black tracking-tight text-foreground sm:text-xl">
              {rail.name}
            </h3>
            <p className="truncate text-xs text-muted-foreground">
              {rail.tagline}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {/* This rail's own pause/play switch. */}
          <button
            type="button"
            onClick={() =>
              setPaused((value) => {
                if (value) {
                  // Resuming: drop any drag-freeze so the CSS loop takes over
                  // in phase from the dropped position (see rail-motion.ts).
                  const track =
                    sectionRef.current?.querySelector<HTMLElement>(
                      ".subject-rail-track",
                    );
                  if (track) resumeTrackFromFreeze(track);
                }
                return !value;
              })
            }
            aria-pressed={paused}
            aria-label={
              paused
                ? `Play the ${rail.name} slides`
                : `Pause the ${rail.name} slides`
            }
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
              paused
                ? "border-primary/50 bg-primary/10 text-primary"
                : "border-border/70 bg-card text-foreground/70 hover:border-primary/50 hover:text-primary"
            }`}
          >
            {paused ? (
              <Play className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <Pause className="h-3.5 w-3.5" aria-hidden />
            )}
            {paused ? "Play" : "Pause"}
          </button>

          <Link
            href={`/class-11-notes/${rail.slug}`}
            className={`group inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${rail.accent.chip} ${rail.accent.border}`}
          >
            Open {rail.name}
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </div>
      </div>

      {/* Full-bleed viewport: slides travel through both screen edges. */}
      <div className="subject-rail-viewport relative -mx-4 mt-4 overflow-hidden md:-mx-6 lg:-mx-8">
        <ul
          className="subject-rail-track flex w-max list-none"
          style={{ animationDuration: rail.duration }}
        >
          {rail.slides.map((slide, index) => (
            <SlideCard
              key={`${rail.slug}-${index}`}
              rail={rail}
              slide={slide}
              stats={stats}
              cardIndex={index}
              totalCards={rail.slides.length}
            />
          ))}
          {/* The identical second set is what makes the loop seamless — it is
              hidden from screen readers and skipped by the Tab key. */}
          {rail.slides.map((slide, index) => (
            <SlideCard
              key={`${rail.slug}-dup-${index}`}
              rail={rail}
              slide={slide}
              stats={stats}
              cardIndex={index}
              totalCards={rail.slides.length}
              duplicate
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Academic essentials — concept, academic fact, topic hint, exam shortcut.
 *
 * Every rail card (all 6 subjects, built-in + corpus + Nepali + teasers)
 * renders these four from its own rows with language-agnostic matching
 * (English + Nepali labels), so no card streams without them. Falls back
 * deterministically when a label is absent — never empty, never invented.
 */
function getAcademicEssentials(
  slide: HomeSubjectSlide,
  railName: string
): Array<{ label: string; text: string }> {
  const lower = (s: string) => s.toLowerCase();
  const find = (needles: string[]) => {
    for (const n of needles) {
      const hit = slide.rows.find((r) => lower(r.label).includes(n));
      if (hit) return hit;
    }
    return undefined;
  };
  const conceptRow =
    find(["concept", "विषय", "status"]) ?? slide.rows[0];
  const factRow =
    find(["condition", "special", "limit", "अपवाद", "विधि"]) ??
    slide.rows[2] ??
    slide.rows[0];
  const shortcutRow =
    find(["trick", "shortcut", "छिटो", "board", "परीक्षा", "meanwhile"]) ??
    slide.rows[slide.rows.length - 1];
  const solvedRow = find(["solved", "उदाहरण"]);
  const hintText = solvedRow
    ? `In ${slide.tag}: master "${slide.title}" — read the Concept first, practise "${solvedRow.label}" (${solvedRow.text.slice(0, 120)}${solvedRow.text.length > 120 ? "…" : ""}), then attempt past board questions. Full notes: ${slide.href}.`
    : `In ${slide.tag}: master "${slide.title}" — read the Concept first, work the example, then attempt past board questions in ${railName}. Full notes: ${slide.href}.`;
  return [
    { label: "Concept", text: conceptRow ? conceptRow.text : slide.title },
    { label: "Academic fact", text: factRow ? factRow.text : hintText },
    { label: "Topic hint", text: hintText },
    {
      label: "Exam shortcut",
      text: shortcutRow ? shortcutRow.text : hintText,
    },
  ];
}

const ESSENTIAL_ICONS = [BookOpen, Lightbulb, Compass, Zap] as const;

/**
 * Card widths clamp to the viewport so a 22rem knowledge card (or a 13rem
 * unit divider) cannot spill past the page inset on screens under 375px.
 * sm/xl steps stay the wide desktop sizes. Both loop copies share these
 * strings, so the measured card step stays identical.
 */
export const RAIL_KNOWLEDGE_CARD_WIDTH =
  "w-[min(22rem,calc(100vw-2.5rem))] sm:w-[38rem] xl:w-[44rem]";

export const RAIL_PLACEHOLDER_CARD_WIDTH =
  "w-[min(13rem,calc(100vw-2.5rem))] sm:w-[16rem]";

/* Memoised: each rail renders its slide set twice (the second copy is the
   seamless-loop duplicate), and a Pause/Play click re-renders only its own
   rail section. Without this every card in that rail re-rendered too. The
   props are stable references (rail, stats), so memo skips the unchanged
   cards. */
const SlideCard = memo(SlideCardView);

function SlideCardView({  rail,
  slide,
  stats,
  cardIndex = 0,
  totalCards = 0,
  duplicate = false,
}: {
  rail: HomeSubjectRail;
  slide: HomeSubjectSlide;
  stats: Record<string, string>;
  cardIndex?: number;
  totalCards?: number;
  duplicate?: boolean;
}) {
  const Icon = resolveRailIcon(slide.icon);
  const stat = slide.statKey ? stats[slide.statKey] : undefined;
  /** Diagrams this card actually renders (a figure the guard drops is not counted). */
  const diagramCount = slide.rows.reduce(
    (total, row) =>
      total +
      (row.figure && prepareRailFigure(row.figure) ? 1 : 0),
    0,
  );

  // Unit divider: the slim section header that opens each syllabus-unit
  // group in the stream (same loop mechanics, same duplicate treatment).
  if (slide.unitDivider) {
    return (
      <li
        className={`me-4 shrink-0 self-center${duplicate ? " subject-rail-duplicate" : ""}`}
      >
        <Link
          href={slide.href}
          aria-hidden={duplicate || undefined}
          tabIndex={duplicate ? -1 : undefined}
          aria-label={
            duplicate
              ? undefined
              : `${slide.unitDivider.unitTitle} — ${slide.unitDivider.meta}`
          }
          className={`group relative flex min-w-0 ${RAIL_PLACEHOLDER_CARD_WIDTH} flex-col justify-center gap-1 overflow-hidden rounded-2xl border border-dashed bg-card/60 p-4 backdrop-blur-sm transition-all hover:-translate-y-1 sm:p-5 ${rail.accent.border}`}
        >
          <span
            className={`text-[10px] font-bold uppercase tracking-wider ${rail.accent.text}`}
          >
            {slide.tag}
          </span>
          <span className="min-w-0 break-words text-base font-black leading-snug tracking-tight text-foreground sm:text-lg">
            {slide.unitDivider.unitTitle}
          </span>
          <span className="min-w-0 break-words text-[11px] font-semibold text-muted-foreground">
            {slide.unitDivider.meta}
          </span>
          <span className="text-[10px] font-semibold text-muted-foreground/80">
            {rail.name} • Unit group {cardIndex + 1}{totalCards > 0 ? ` of ${totalCards}` : ""}
          </span>
          <span
            className={`relative inline-flex items-center gap-1 text-[11px] font-bold ${rail.accent.text}`}
          >
            Open
            <ArrowRight
              className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
        </Link>
      </li>
    );
  }

  return (
    <li
      className={`me-4 shrink-0${duplicate ? " subject-rail-duplicate" : ""}`}
    >
      <Link
        href={slide.href}
        aria-hidden={duplicate || undefined}
        tabIndex={duplicate ? -1 : undefined}
        className={`group relative flex h-full min-w-0 ${RAIL_KNOWLEDGE_CARD_WIDTH} flex-col gap-3 overflow-hidden rounded-2xl border bg-card/80 p-4 shadow-sm backdrop-blur-sm transition-all hover:-translate-y-1 hover:shadow-lg sm:p-6 ${
          slide.teaser ? "border-dashed" : ""
        } ${rail.accent.border}`}
      >
        <span
          aria-hidden
          className={`pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full opacity-70 blur-2xl ${rail.accent.glow}`}
        />

        <div className="relative flex items-start justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <span
              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${rail.accent.soft} ${rail.accent.icon}`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden />
            </span>
            <span
              className={`whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${rail.accent.chip}`}
            >
              {slide.tag}
            </span>
          </span>

          {stat ? (
            <span className="whitespace-nowrap pt-0.5 font-mono text-[10px] font-semibold text-muted-foreground/80">
              {stat}
            </span>
          ) : null}
        </div>

        <h4 className="relative min-w-0 break-words text-base font-black leading-snug tracking-tight text-foreground sm:text-lg">
          {slide.title}
        </h4>

        {/* More info: rail context, card position, section and diagram counts —
            one full-width line so the idea finishes instead of truncating. */}
        <p className="relative flex w-full min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold text-muted-foreground">
          <span className="truncate">
            {rail.name} • Card {cardIndex + 1}{totalCards > 0 ? ` of ${totalCards}` : ""} • {slide.rows.length} sections • {slide.tag}
          </span>
          {diagramCount > 0 ? (
            <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${rail.accent.chip}`}>
              {diagramCount} diagram{diagramCount === 1 ? "" : "s"}
            </span>
          ) : null}
        </p>

        {/* Academic essentials in every rail: concept, academic fact, topic
            hint, exam shortcut — full-width ordered rows so each idea
            finishes on its own line. Derived from the card's own rows. */}
        <div className="relative grid w-full grid-cols-1 gap-2 rounded-xl border border-border/60 bg-muted/20 p-3 sm:p-4">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
            Academic essentials — concept • fact • hint • shortcut
          </p>
          {getAcademicEssentials(slide, rail.name).map((item, i) => {
            const EssentialIcon = ESSENTIAL_ICONS[i % ESSENTIAL_ICONS.length];
            return (
              <div key={`${item.label}-${i}`} className="grid w-full grid-cols-1 gap-1">
                <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70">
                  <EssentialIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  <span className="tabular-nums rounded bg-background px-1.5 py-0.5 text-[10px] font-extrabold text-foreground/70">
                    {String(i + 1).padStart(2, "0")} / 04
                  </span>
                  {item.label}
                </p>
                <p className="w-full min-w-0 break-words text-sm leading-[1.8] text-foreground/90">
                  {item.text}
                </p>
              </div>
            );
          })}
        </div>

        {/* Ordered full-width rows: Concept → Formula → Conditions → Special cases
            → Solved → Limit → Derivation → Trick → Board use (the data file
            names them per card, e.g. नेपाली uses सूत्र / अपवाद / उदाहरण).
            Single column so each idea finishes on its own line instead of
            wrapping mid-sentence in a narrow label/value split. */}
        <dl className="relative flex flex-1 flex-col gap-2.5">
          {slide.rows.map((row, rowIndex) =>
            row.kind === "formula" ? (
              <div key={`${row.label}-${rowIndex}`} className="grid gap-1.5 w-full">
                <dt className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70">
                  <span className="tabular-nums rounded bg-muted px-1.5 py-0.5 text-[10px] font-extrabold text-foreground/70">
                    {String(rowIndex + 1).padStart(2, "0")} / {String(slide.rows.length).padStart(2, "0")}
                  </span>
                  {row.label}
                </dt>
                <dd className="w-full min-w-0 whitespace-pre-wrap break-words rounded-lg border border-border/60 bg-background/60 px-3 py-2 font-mono text-[13px] leading-[1.75] text-foreground/90">
                  {row.text}
                  <RailFigureBox
                    figure={row.figure}
                    index={figureNumber(slide.rows, rowIndex)}
                    rowLabel={row.label}
                  />
                </dd>
              </div>
            ) : (
              <div
                key={`${row.label}-${rowIndex}`}
                className="grid grid-cols-1 gap-1 border-t border-border/40 pt-2.5 first:border-0 first:pt-0 w-full"
              >
                <dt className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70">
                  <span className="tabular-nums rounded bg-muted px-1.5 py-0.5 text-[10px] font-extrabold text-foreground/70">
                    {String(rowIndex + 1).padStart(2, "0")} / {String(slide.rows.length).padStart(2, "0")}
                  </span>
                  {row.label}
                </dt>
                <dd className="w-full min-w-0 break-words text-sm leading-[1.8] text-muted-foreground">
                  {row.text}
                  <RailFigureBox
                    figure={row.figure}
                    index={figureNumber(slide.rows, rowIndex)}
                    rowLabel={row.label}
                  />
                </dd>
              </div>
            ),
          )}
        </dl>

        {/* More info footer: what the card covers + where Open leads. */}
        <div className="relative mt-auto flex w-full items-center justify-between gap-2 border-t border-border/40 pt-2.5">
          <span className="min-w-0 truncate text-[11px] font-semibold text-muted-foreground">
            {slide.rows.length} key points{stat ? ` • ${stat}` : ""} • {slide.tag}
          </span>
          <span
            className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-bold ${rail.accent.text}`}
          >
            Open {rail.name}
            <ArrowRight
              className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
        </div>
      </Link>
    </li>
  );
}

/**
 * The drawing a row asked for, in the rectangular box the owner asked for
 * (2026-10-06): "insert the diagrams, in a rectangular box at conceptual place
 * based on their need". It renders directly under that row's text, so the
 * picture sits at the concept — Concept, Derivation, Special cases, wherever
 * the card attached it — and never in a separate gallery.
 *
 * The card only supplies a string. `prepareRailFigure` puts it through the
 * note-visuals guard (one bounded `<svg>` block, no scripting/styling/external
 * refs/`id` references) and returns null for anything it refuses, so a figure
 * that would be wrong is skipped rather than half-drawn. A drawing is inked on
 * white "paper" in both themes, exactly like a textbook figure.
 */
/* The guard result depends only on the figure object, which is a stable
   reference inside the rail data. Cache it so the duplicate copy and every
   re-render reuse one guarded string instead of running the guard again. */
const railFigureCache = new WeakMap<
  SubjectSlideFigure,
  ReturnType<typeof prepareRailFigure>
>();

function guardedRailFigure(figure: SubjectSlideFigure) {
  const cached = railFigureCache.get(figure);
  if (cached !== undefined) return cached;
  const prepared = prepareRailFigure(figure);
  railFigureCache.set(figure, prepared);
  return prepared;
}

/**
 * 1-based number of the figure carried by `rowIndex` — counts the rows up to
 * and including it that actually ship a drawing, so the labels read 1, 2, 3 …
 * and always name the row the picture belongs to.
 */
function figureNumber(
  rows: HomeSubjectSlide["rows"],
  rowIndex: number,
): number {
  return rows
    .slice(0, rowIndex + 1)
    .filter((row) => typeof row.figure?.svg === "string" && row.figure.svg.trim())
    .length;
}

/**
 * A labelled diagram: a `Figure n · <row label>` kicker, the guarded drawing in
 * its white "paper" box, then the caption. The label is what makes the picture
 * self-explanatory — a reader always knows which row it belongs to, even when
 * the card is paused mid-stream.
 */
function RailFigureBox({
  figure,
  index,
  rowLabel,
}: {
  figure?: SubjectSlideFigure;
  index?: number;
  rowLabel?: string;
}) {
  const prepared = figure ? guardedRailFigure(figure) : null;
  if (!prepared) return null;
  return (
    <figure className="rail-figure">
      {index && rowLabel ? (
        <p className="mb-1.5 flex items-baseline gap-2">
          <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white">
            Figure {index}
          </span>
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
            {rowLabel}
          </span>
        </p>
      ) : null}
      <div
        className="rail-figure__canvas"
        // Guard-checked twice before it reaches this raw-HTML pass: on the
        // server in home-rails-corpus.ts, and again in prepareRailFigure.
        dangerouslySetInnerHTML={{ __html: prepared.svg }}
      />
      {prepared.caption ? (
        <figcaption className="rail-figure__caption">
          {prepared.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
