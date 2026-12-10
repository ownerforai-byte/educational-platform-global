/**
 * NEB Education (nebeducation.com) - Class 11 textbook, model-question and
 * chapter-notes PDFs hosted on Google Drive.
 *
 * Every Drive id below was extracted from the provider's own page (crawled
 * 2026-12-07 with content-tools/streams/probe-new-providers.mjs style probing);
 * nothing is invented. Entries are subject-scoped: they appear on every
 * chapter of their subject, in their own labelled stream block, and are never
 * mixed into the platform Direct-stream pool.
 */
import { isStreamSourceEnabled } from "@/lib/stream-sources";
import { frameSrcFor } from "@/lib/pdf-src";

const CLASS_11 = "class-11-notes";

export type NebEducationKind = "book" | "model" | "notes";

export type NebEducationEntry = {
  id: string;
  title: string;
  articleUrl: string;
  subjectSlug: string;
  kind: NebEducationKind;
  driveIds: string[];
};

const BOOKS = "https://www.nebeducation.com/2026/10/class-11";

/** Textbook pages (one Drive PDF each), filed under their NEB subject slug. */
export const NEB_EDUCATION_BOOKS: NebEducationEntry[] = [
  { id: "nebedu-11-physics-book", title: "NEB Education · Class 11 Physics Book", articleUrl: `${BOOKS}-physics-book.html`, subjectSlug: "physics", kind: "book", driveIds: ["1Rx6BFYiNnFD89QrYm5G73ByVp3WYB68G"] },
  { id: "nebedu-11-chemistry-book", title: "NEB Education · Class 11 Chemistry Book", articleUrl: `${BOOKS}-chemistry-book.html`, subjectSlug: "chemistry", kind: "book", driveIds: ["1UTGuO0rxIe5ofXHX5sJ7_tR4IcW13sg7"] },
  { id: "nebedu-11-biology-book", title: "NEB Education · Class 11 Biology Book", articleUrl: `${BOOKS}-biology-book.html`, subjectSlug: "biology", kind: "book", driveIds: ["1WOPtRj6G0oJV300SCPQiftuNFtZL2vHi"] },
  { id: "nebedu-11-english-book", title: "NEB Education · Class 11 English Book", articleUrl: "https://www.nebeducation.com/2025/07/class-11-english-book.html", subjectSlug: "english", kind: "book", driveIds: ["1k4QnfJIvxAcs7p-_NQcAUCy389zOvLho"] },
  { id: "nebedu-11-nepali-book", title: "NEB Education · Class 11 Nepali Book", articleUrl: "https://www.nebeducation.com/2025/07/class-11-nepali-book.html", subjectSlug: "nepali", kind: "book", driveIds: ["1UJ8VKo2050hLODEeCrdsPI_7duZNU0zv"] },
];

/** Model questions + chapter notes (multi-PDF pages). */
export const NEB_EDUCATION_EXTRAS: NebEducationEntry[] = [
  {
    id: "nebedu-11-model-questions",
    title: "NEB Education · Class 11 All-Subject Model Questions",
    articleUrl: "https://www.nebeducation.com/2025/07/class-11-all-subject-model-questions_01364019037.html",
    subjectSlug: "all",
    kind: "model",
    driveIds: ["1FNYywKQnXY_r8qU_JrFymsDgocceqDDw"],
  },
  {
    id: "nebedu-11-physics-notes",
    title: "NEB Education · Class 11 Physics Notes",
    articleUrl: "https://www.nebeducation.com/2025/07/class-11-physics-notes.html",
    subjectSlug: "physics",
    kind: "notes",
    driveIds: [
      "1IjhI-NXYlTkmWGgkZAZejddwa32ckl5K",
      "1dMAoU61-Uxeykk78mFc0cD7-AAhd5we4",
      "1mF1qoiAWm7JDQBIsN_Xlze2kbsawCtJW",
      "1JvnLwuLsk23Hrt4xDO0QMUlhtmoXxX5O",
      "1J0iLpkstXriWRqfNKh86fBME-v1dFg9i",
      "1fTRZR5piPWgg8lbKbLqUxPKD-Twb4dIN",
      "1Ca9sF02HCSpMr9ahZpcN8jSOkmpnX14p",
    ],
  },
  {
    id: "nebedu-11-biology-notes",
    title: "NEB Education · Class 11 Biology Notes",
    articleUrl: "https://www.nebeducation.com/2025/07/class-11-biology-notes_8.html",
    subjectSlug: "biology",
    kind: "notes",
    driveIds: [
      "16l-edo1T3j_LP06O0ncYms89-i25uJr_",
      "16OuR12jB4qhO52vhF4Q2pRrXwxN5UD8Y",
      "1kELxHYvd1X0ceAYQSFqHu0NhHBy0Cwrn",
      "1HzSdnZeTDneOfSKZt8p6CHiaoQy9puUq",
      "1Fgj2j7_vBtn9OrRpodJSfxU7bBvy1OOB",
      "1zS_6Vh4mwvw0qmvvzpLbT2nGB8ZyvLpg",
      "1naQszEXR8ZpinXYu-LUQrZ4oOLFY-ltu",
      "1exTlqLHAfrihYNaZf58tUNOGZ6Q0hTbZ",
      "1zscvSTdWGdoSKQBz1dXiZCgMX4-0yF0R",
      "1qb-SKucmLaT4YSLZ60A5yo37ZosYRYMf",
      "1EVgZCU-0kVv3VRBkruVaqFPoVmSGZyCL",
      "1Ia2pYs5C8dvx39SCa_tsHIGgnEKN3X5m",
      "1_1uWyc6-mVkZ1nne_cg5Rx2E30gqE1jR",
      "1UUNer381pr5HGy-Z6aZqU7-DoVg3XW_o",
      "124wjTP25UzadvWkCouKcR4_uxYwGpEk2",
      "1n8C_IgRcaYuYH_nbrRUGX1y70RfImHff",
      "1i64Qhjx0ci4m9JOBVWpdtpXBvkMiyuNg",
      "1uTv0P6tiBkoRbAAY6peAQiKK5kuzqD0K",
    ],
  },
];

export const NEB_EDUCATION_ENTRIES: NebEducationEntry[] = [
  ...NEB_EDUCATION_BOOKS,
  ...NEB_EDUCATION_EXTRAS,
];

export type NebEducationStreamPdf = {
  id: string;
  title: string;
  src: string;
  articleUrl: string;
  scope: "chapter" | "subject";
};

const KIND_LABEL: Record<NebEducationKind, string> = {
  book: "book",
  model: "model questions",
  notes: "notes",
};

/**
 * Class 11 only - every NEB Education PDF for this subject (or the
 * all-subject model questions), one stream entry per Drive file.
 */
export function getChapterNebEducationStreamPdfs(
  classSlug: string,
  subjectSlug: string,
): NebEducationStreamPdf[] {
  if (!isStreamSourceEnabled("nebeducation")) return [];
  if (classSlug !== CLASS_11) return [];

  const flat: NebEducationStreamPdf[] = [];
  const seenSrc = new Set<string>();
  for (const entry of NEB_EDUCATION_ENTRIES) {
    if (entry.subjectSlug !== subjectSlug && entry.subjectSlug !== "all") continue;
    entry.driveIds.forEach((driveId, index) => {
      const src = frameSrcFor(`https://drive.google.com/file/d/${driveId}/preview`);
      if (seenSrc.has(src)) return;
      seenSrc.add(src);
      flat.push({
        id: `${entry.id}:pdf:${driveId}`,
        title:
          entry.driveIds.length > 1
            ? `${entry.title} · ${KIND_LABEL[entry.kind]} PDF ${index + 1}`
            : `${entry.title} · ${KIND_LABEL[entry.kind]}`,
        src,
        articleUrl: entry.articleUrl,
        scope: entry.subjectSlug === "all" ? "subject" : "chapter",
      });
    });
  }
  return flat;
}
