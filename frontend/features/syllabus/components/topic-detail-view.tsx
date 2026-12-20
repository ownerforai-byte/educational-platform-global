import Link from "next/link";
import { EmptyState } from "@/components/content/empty-state";
import { TopicComingSoonBanner } from "@/components/content/topic-coming-soon-banner";
import { hasTopicManifestNotes } from "@/lib/topic-content-index";
import { MindmapInterface } from "@/features/mindmap/components/mindmap-interface";
import { getTopicMindmap, buildSyllabusTopicMindmap } from "@/features/mindmap/queries";
import { buildClassificationTree } from "@/features/mindmap/classification-tree";
import { OfficialSyllabusPanel } from "./official-syllabus-panel";
import { SubjectSectionNav } from "./subject-section-nav";
import { getUnitTopic } from "../queries";
import { nextSyllabusTopic } from "../next-topic";
import { ContentTabs } from "@/components/content/content-tabs";
import { TopicProgressControls } from "@/components/progress/topic-progress-controls";
import { TopicVideo } from "@/features/lab/components/topic-video";
import { hasLanguageProTrack } from "../language-pro";
import { TopicSupplementalMaterials } from "@/components/content/topic-supplemental-materials";
import { getTopicSupplementalContent } from "@/lib/content/topic-supplemental";
import { ChevronRight, ArrowLeft, Lightbulb, NotebookPen } from "lucide-react";

/**
 * The topic's concept-JSON payload from the shared content manifest — used
 * only for the classification tree's `related` branch. Server-side (the
 * manifest is ~8 MB); returns undefined on any miss or load failure.
 */
async function mindmapConceptFor(
  classSlug: string,
  subjectSlug: string,
  unitId: string,
  topicSlug: string,
): Promise<{ related?: string[] } | undefined> {
  try {
    const { loadData } = await import("@/lib/data-loader");
    const { normalizeClassDir, classDirOfTrack, parseContentPath } = await import("@/lib/content/paths");
    const manifest = await loadData<Array<{ path: string; data?: Record<string, unknown> }>>(
      "content/manifest.json",
    );
    if (!Array.isArray(manifest)) return undefined;
    const classDir = normalizeClassDir(classDirOfTrack(classSlug));
    const match = manifest.find((entry) => {
      const parsed = parseContentPath(entry.path);
      if (parsed?.kind !== "concepts") return false;
      if (parsed.classDir !== classDir || parsed.subjectSlug !== subjectSlug || parsed.unitSlug !== unitId) {
        return false;
      }
      const data = entry.data as { topicSlug?: unknown } | undefined;
      return typeof data?.topicSlug === "string" && data.topicSlug === topicSlug;
    });
    const data = match?.data as { related?: unknown } | undefined;
    return Array.isArray(data?.related) ? { related: data!.related as string[] } : undefined;
  } catch {
    return undefined;
  }
}

export async function TopicDetailView({
  classSlug,
  subjectSlug,
  unitId,
  topicSlug,
}: {
  classSlug: string;
  subjectSlug: string;
  unitId: string;
  topicSlug: string;
}) {
  const data = getUnitTopic(classSlug, subjectSlug, unitId, topicSlug);
  const basePath = `/${classSlug}/${subjectSlug}`;

  if (!data) {
    return (
      <EmptyState
        title="Topic not found"
        description="This topic is not listed in the official syllabus for this unit."
      />
    );
  }

  const { unit, topic } = data;
  const next = nextSyllabusTopic(classSlug, subjectSlug, unit.id, topic.slug);

  // Classified JSON filed under this exact topic (guides, worked examples,
  // practice sets, PYQs, formula sheets, graphs). Selected here rather than in
  // the browser: the manifest is ~8 MB and a page needs a handful of entries.
  const supplemental = await getTopicSupplementalContent({
    classSlug,
    subjectSlug,
    unitSlug: unit.id,
    topicSlug: topic.slug,
    topics: unit.topicEntries.map((entry) => ({ slug: entry.slug, title: entry.title })),
  });

  const hasNotes = await hasTopicManifestNotes(subjectSlug, unitId, topic.slug, classSlug);
  // The topic's concept JSON (for the classification tree's `related` branch).
  const topicConcept = await mindmapConceptFor(classSlug, subjectSlug, unitId, topic.slug);
  const classificationTree = buildClassificationTree({
    topicTitle: topic.title,
    unitTitle: unit.title,
    unitTopics: unit.topicEntries.map((entry) => entry.title),
    related: topicConcept?.related,
    subjectSlug,
  });
  let mindmap: Awaited<ReturnType<typeof getTopicMindmap>> | undefined;
  try {
    mindmap = await getTopicMindmap({
      classSlug,
      subjectSlug,
      unitId,
      topicSlug: topic.slug,
      topicTitle: topic.title,
    });
  } catch {
    mindmap = {
      id: `${classSlug}/${subjectSlug}/${unitId}/${topic.slug}`,
      title: topic.title,
      classSlug,
      subjectSlug,
      unitId,
      topicSlug: topic.slug,
      source: "syllabus",
      root: buildSyllabusTopicMindmap(topic.title, topic.slug),
      mediaUrl: null,
      href: `/${classSlug}/${subjectSlug}/chapters/${unitId}/topics/${topic.slug}#mindmap`,
    };
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <SubjectSectionNav basePath={basePath} active="chapters" />

      {/* Complete Chapter/Unit Syllabus Above */}
      <OfficialSyllabusPanel
        heading="Chapter Syllabus Context"
        description={`Complete official syllabus for ${unit.title}. The highlighted topic below is currently active.`}
        units={[unit]}
        basePath={basePath}
        highlightUnitId={unit.id}
        highlightTopicSlug={topic.slug}
      />

      {/* Breadcrumbs & Active Topic Title */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Link href={basePath} className="hover:text-foreground">Subject</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href={`${basePath}/chapters/${unit.id}`} className="hover:text-foreground">
            {unit.title}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="font-semibold text-foreground truncate">{topic.title}</span>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{topic.title}</h1>
      </div>

      {/* Active journey tracking: opening this topic records a "started" row
          for the signed-in student, who can flip it to completed from here. */}
      <TopicProgressControls
        classSlug={classSlug}
        subjectSlug={subjectSlug}
        unitSlug={unit.id}
        topicSlug={topic.slug}
      />

      {/* Animated explainer video for topics that have one; renders nothing otherwise. */}
      <TopicVideo topicSlug={topic.slug} />

      {/* Explicit Coming Soon state when no authored notes exist yet */}
      {!hasNotes && (
        <TopicComingSoonBanner
          topicTitle={topic.title}
          backHref={`${basePath}/chapters/${unit.id}`}
          backLabel="Unit topics"
        />
      )}

      <ContentTabs
        classSlug={classSlug}
        subjectSlug={subjectSlug}
        unitId={unitId}
        topicSlug={topic.slug}
        unit={unit}
        tabProfile={hasLanguageProTrack(subjectSlug) ? "language-syllabus-pro" : "default"}
      />

      {supplemental.length > 0 && (
        <TopicSupplementalMaterials entries={supplemental} scope="topic" />
      )}

      {hasLanguageProTrack(subjectSlug) && (
        <p className="text-sm text-muted-foreground">
          <Link
            href={`${basePath}/chapters/${unit.id}/topics/${topic.slug}/pro`}
            className="font-semibold text-primary hover:underline"
          >
            Open the companion study view
          </Link>
          {" — "}
          notes, self-check, related topics, bounds, exam tips, journal and resources only.
        </p>
      )}

      {/* Topic Mindmap Block */}
      <section aria-labelledby="topic-mindmap-heading" className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm space-y-4 sm:rounded-3xl sm:p-6">
        <div>
          <h2 id="topic-mindmap-heading" className="text-base font-bold text-foreground sm:text-lg">Topic mindmap</h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">Explore sub-concepts and links at a glance.</p>
        </div>
        <MindmapInterface
          title={topic.title}
          root={mindmap.root}
          source={mindmap.source}
        />
      </section>

      {/* Classification Tree Block — under the mindmap: the syllabus's own
          types for this topic plus the chapter's classification order and any
          authored related topics (deterministic, from the syllabus + concept
          JSON; renders nothing when the topic carries no classification). */}
      {classificationTree && (
        <section aria-labelledby="topic-classification-heading" className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm space-y-4 sm:rounded-3xl sm:p-6">
          <div>
            <h2 id="topic-classification-heading" className="text-base font-bold text-foreground sm:text-lg">Classification tree</h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              The topic's own types, the chapter's classification order and related topics — all types in curriculum order.
            </p>
          </div>
          <MindmapInterface
            title={`${topic.title} — classification tree`}
            root={classificationTree}
            source="syllabus"
            initialDepth={2}
          />
        </section>
      )}

      {/* Companion pages for this topic: its exercise set (अभ्यास) and its
          Concepts, Legends & Facts sheet (exam shortcuts, time-saving notes and
          PYQ solutions live there). */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <Link
          href={`${basePath}/chapters/${unit.id}/topics/${topic.slug}/exercises`}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border/60 px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <NotebookPen className="h-4 w-4" />
          <span>Exercises{subjectSlug === "nepali" ? " · अभ्यास" : ""}</span>
        </Link>
        <Link
          href={`/legend/${classSlug}/${subjectSlug}/${unit.id}/${topic.slug}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border/60 px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Lightbulb className="h-4 w-4" />
          <span>Concepts, Legends &amp; Facts</span>
        </Link>
      </div>

      <nav aria-label="Topic navigation" className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
        <Link
          href={`${basePath}/chapters/${unit.id}`}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg px-1 -mx-1"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Unit Syllabus &amp; Topics</span>
        </Link>
        {next && (
          <Link
            href={next.href}
            rel="next"
            className="inline-flex min-h-11 max-w-full items-center gap-3 rounded-lg bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:max-w-[55%]"
          >
            <span className="min-w-0 break-words">
              <span className="block text-xs font-medium">Next topic</span>
              <span className="block text-sm font-semibold">{next.title}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}
