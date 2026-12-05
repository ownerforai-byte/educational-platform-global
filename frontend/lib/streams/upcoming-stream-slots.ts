/**
 * ═══════════════════════════════════════════════════════════════════════════
 * UPCOMING DIRECT STREAM SLOTS (10 Reusable Placeholders)
 * ═══════════════════════════════════════════════════════════════════════════
 * Pre-rendered empty stream slots labelled "Coming" across chapter stream
 * panels and Resource Vault so future streams can be dropped in directly by
 * setting `src` (Google Drive /preview or /view link, `/pdfs/...`, `/resources/...`,
 * or `/materials/...`) and `title` on any slot below — zero component edits or
 * new scaffolding needed.
 *
 * Optional scoping: leave `classSlug`, `subjectSlug`, and `unitId` undefined to
 * show/promote a slot everywhere, or set them to target a single class,
 * subject, or syllabus unit.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export type ReservedStreamSlot = {
  id: string;
  slotNumber: number;
  title: string;
  src: string;
  classSlug?: string;
  subjectSlug?: string;
  unitId?: string;
  sourceLabel?: string;
  scope?: "chapter" | "subject";
};

export const UPCOMING_STREAM_SLOT_COUNT = 10;

export const UPCOMING_STREAM_SLOTS: readonly ReservedStreamSlot[] = Array.from(
  { length: UPCOMING_STREAM_SLOT_COUNT },
  (_, index) => ({
    id: `coming-slot-${String(index + 1).padStart(2, "0")}`,
    slotNumber: index + 1,
    title: "",
    src: "",
    sourceLabel: "Upcoming stream",
    scope: "chapter",
  }),
);

export function resolveUpcomingStreamSlots(
  slots: readonly ReservedStreamSlot[],
  filter?: {
    classSlug?: string;
    subjectSlug?: string;
    unitId?: string;
  },
): ReservedStreamSlot[] {
  const classSlug = filter?.classSlug?.toLowerCase();
  const subjectSlug = filter?.subjectSlug?.toLowerCase();
  const unitId = filter?.unitId?.toLowerCase();

  return slots.filter((slot) => {
    if (slot.classSlug && classSlug && slot.classSlug.toLowerCase() !== classSlug) {
      return false;
    }
    if (slot.subjectSlug && subjectSlug && slot.subjectSlug.toLowerCase() !== subjectSlug) {
      return false;
    }
    if (slot.unitId && unitId && slot.unitId.toLowerCase() !== unitId) {
      return false;
    }
    return true;
  });
}
