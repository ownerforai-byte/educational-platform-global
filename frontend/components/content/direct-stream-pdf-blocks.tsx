/**
 * ═══════════════════════════════════════════════════════════════════════════
 * ⚠️ IMPORTANT — RETAINED CODE, NOT DEAD CODE ⚠️  See lib/stream-sources.ts.
 * ═══════════════════════════════════════════════════════════════════════════
 * All three PDF sources (webnotee, platform, nepalenotes) are LIVE. Owner
 * request 2026-11-08 hides ONLY the small badge that says which source a note
 * came from — see SHOW_SOURCE_BADGE. Streams and every source PDF keep working.
 * DO NOT delete this component, its call sites, or the hidden badge branch.
 *
 * DOC-COUNT-DRIVEN: renders ONE large rectangular block per entry in `pdfs`.
 * There is deliberately NO fixed two-block limit built in here; the caller
 * passes the chapter's real document count. Built once, rendered from every
 * chapter page and every topic Resources tab (six subjects, both classes).
 *
 * "Direct stream" means the document is framed live from where it lives — a
 * Google Drive /preview URL, a WebNotee article, or a platform PDF — and is
 * read in place. There is deliberately NO download control here.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { BookOpen, Clock, FileText, NotebookPen, PencilLine, Radio } from "lucide-react";
import { type ChapterStreamPdf } from "@/lib/chapter-resources";
import { frameSrcFor } from "@/lib/pdf-src";
import { SHOW_SOURCE_BADGE } from "@/lib/stream-sources";
import {
  UPCOMING_STREAM_SLOTS,
  type ReservedStreamSlot,
  resolveUpcomingStreamSlots,
} from "@/lib/streams/upcoming-stream-slots";

/**
 * What a streamed document is, read only from its own title/source label
 * (the catalog carries no type field, so nothing is invented): textbooks and
 * guides are BOOK; exercise/worked-solution/question material is EXERCISE;
 * the fallback is NOTE.
 */
type StreamKind = "book" | "exercise" | "note";

const STREAM_KIND_ORDER: readonly StreamKind[] = ["book", "exercise", "note"];

const STREAM_KIND_META: Record<
  StreamKind,
  { label: string; icon: typeof BookOpen }
> = {
  book: { label: "Book", icon: BookOpen },
  exercise: { label: "Exercise", icon: PencilLine },
  note: { label: "Note", icon: NotebookPen },
};

export function streamKindOf(pdf: Pick<ChapterStreamPdf, "title" | "sourceLabel">): StreamKind {
  const text = `${pdf.title} ${pdf.sourceLabel}`.toLowerCase();
  if (/(textbook|book|guide|exam cram|hub|masterclass)/.test(text)) return "book";
  if (/(exercise|solution|solved|probable|question|mcq|test|workbook|exam)/.test(text)) return "exercise";
  return "note";
}

export function DirectStreamPdfBlocks({
  pdfs,
  unitTitle,
  classSlug,
  subjectSlug,
  unitId,
  upcomingSlots = UPCOMING_STREAM_SLOTS,
}: {
  pdfs: ChapterStreamPdf[];
  unitTitle?: string;
  classSlug?: string;
  subjectSlug?: string;
  unitId?: string;
  upcomingSlots?: readonly ReservedStreamSlot[];
}) {
  const resolvedSlots = resolveUpcomingStreamSlots(upcomingSlots, {
    classSlug,
    subjectSlug,
    unitId,
  });

  const promotedStreams: ChapterStreamPdf[] = resolvedSlots
    .filter((slot) => slot.src.trim().length > 0)
    .map((slot) => ({
      id: slot.id,
      title: slot.title.trim() || `Stream ${slot.slotNumber}`,
      src: frameSrcFor(slot.src.trim()),
      sourceLabel: slot.sourceLabel ?? "Platform document",
      scope: slot.scope ?? "chapter",
      source: "platform",
    }));

  // Books first, then exercises, then notes - each group keeps its source
  // order, so the boundary row below always marks where books end.
  const livePdfs = [...pdfs, ...promotedStreams]
    .map((pdf) => ({ pdf, kind: streamKindOf(pdf) }))
    .sort((a, b) => STREAM_KIND_ORDER.indexOf(a.kind) - STREAM_KIND_ORDER.indexOf(b.kind))
    .map(({ pdf, kind }) => ({ ...pdf, kind }));
  const bookCount = livePdfs.filter((pdf) => pdf.kind === "book").length;
  const comingSlots = resolvedSlots.filter((slot) => slot.src.trim().length === 0);

  // All sources are live. If neither live PDFs nor reserved upcoming slots
  // exist, render nothing.
  if (livePdfs.length === 0 && comingSlots.length === 0) return null;

  return (
    <section className="space-y-3" aria-label="Direct stream documents">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
          <Radio className="h-4 w-4 text-emerald-500" />
          Direct stream
          {unitTitle ? <span className="font-normal text-muted-foreground">· {unitTitle}</span> : null}
        </h3>
        <span className="text-[11px] font-medium text-muted-foreground">
          Live read · no download · {livePdfs.length} {livePdfs.length === 1 ? "stream" : "streams"}
          {comingSlots.length > 0 ? ` · ${comingSlots.length} coming` : ""}
        </span>
      </div>

      <div className="space-y-4">
        {livePdfs.map((pdf, index) => {
          const meta = STREAM_KIND_META[pdf.kind];
          const KindIcon = meta.icon;
          return (
            <div key={pdf.id} data-stream-kind={pdf.kind}>
              {/* Small boundary: books end here, exercises and notes start. */}
              {index === bookCount && bookCount > 0 && bookCount < livePdfs.length ? (
                <div
                  className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
                  role="separator"
                >
                  <span className="h-px flex-1 bg-border" aria-hidden="true" />
                  <span className="rounded-full border border-border/70 bg-muted/40 px-3 py-0.5">
                    Books end here · exercises &amp; notes below
                  </span>
                  <span className="h-px flex-1 bg-border" aria-hidden="true" />
                </div>
              ) : null}
              <div className="overflow-hidden rounded-2xl border border-border/70 bg-background">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-muted/40 px-4 py-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
                    <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Stream {index + 1}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                      <KindIcon className="h-3 w-3" aria-hidden="true" />
                      {meta.label}
                    </span>
                    <FileText className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                    <span className="truncate text-sm font-medium text-foreground" title={pdf.title}>
                      {pdf.title}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full border border-border/60 px-2 py-0.5 text-[11px] text-muted-foreground">
                    {pdf.scope === "chapter" ? "This chapter" : "Subject reference"}
                  </span>
                </div>

                <iframe
                  src={pdf.src}
                  title={pdf.title}
                  loading="lazy"
                  allow="fullscreen"
                  className="block h-[60vh] min-h-[480px] w-full border-0 bg-white sm:h-[72vh] sm:min-h-[620px]"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-4 py-2 text-[11px] text-muted-foreground">
                  {/* ⚠️ Only this source label is hidden for now (owner 2026-11-08).
                      Retained markup — flip SHOW_SOURCE_BADGE to show it again. */}
                  {SHOW_SOURCE_BADGE ? <span>{pdf.sourceLabel}</span> : <span />}
                  <span>Direct stream · read in place</span>
                </div>
              </div>
            </div>
          );
        })}

        {comingSlots.map((slot, index) => (
          <div
            key={slot.id}
            data-stream-slot="coming"
            data-slot-number={slot.slotNumber}
            className="overflow-hidden rounded-2xl border border-dashed border-border/70 bg-background"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-muted/30 px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500/80" aria-hidden="true" />
                <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Stream {livePdfs.length + index + 1}
                </span>
                <FileText className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="truncate text-sm font-medium text-muted-foreground">
                  {slot.title.trim() || "Coming"}
                </span>
              </div>
              <span className="shrink-0 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                Coming
              </span>
            </div>

            <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 bg-muted/10 px-6 py-10 text-center sm:min-h-[260px]">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="text-base font-semibold text-foreground">Coming</p>
              <p className="max-w-md text-xs text-muted-foreground">
                Reserved stream slot · ready to be replaced directly by an upcoming PDF stream
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-4 py-2 text-[11px] text-muted-foreground">
              {SHOW_SOURCE_BADGE ? <span>{slot.sourceLabel ?? "Upcoming stream"}</span> : <span />}
              <span>Direct stream · coming soon</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
