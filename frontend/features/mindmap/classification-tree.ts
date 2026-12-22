import type { MindmapNode } from "./types";
import { splitTopicTitle } from "./topic-map-builder";

/**
 * Classification-tree builder — the companion diagram under a topic's mind map.
 *
 * Two deterministic sources, in priority order (no facts are invented):
 *
 *   1. The topic's own syllabus title: when it is a classification/topic title
 *      ("Classification of matter", "Friction and types of friction",
 *      "Types of quadrilaterals: parallelogram, trapezoid, kite"), the tree
 *      branches over the syllabus's own parts, one per line.
 *   2. The unit's topic list in curriculum order: every sibling topic becomes
 *      a branch of "this chapter's classification order", so the diagram shows
 *      how the chapter's types are arranged and where this topic sits.
 *
 * A related-topics list from the topic's concept JSON is appended as its own
 * branch when one is authored.
 */

export interface ClassificationTreeInput {
  topicTitle: string;
  /** Every topic of the unit, in curriculum order. */
  unitTopics?: string[];
  /** Unit title, used as a branch label. */
  unitTitle?: string;
  /** The topic's authored `related` labels from its concept JSON. */
  related?: string[];
  /** Subject slug — Nepali maps get Nepali labels. */
  subjectSlug?: string;
}

const MAX_TYPES = 14;
const MAX_SIBLINGS = 16;
const MAX_RELATED = 10;

function clean(text: string): string {
  return text
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function shorten(text: string, max = 72): string {
  const value = clean(text);
  return value.length <= max ? value : `${value.slice(0, max - 1).trimEnd()}…`;
}

function nodeId(prefix: string, index: number, label: string): string {
  const slug = label.slice(0, 20).replace(/\s+/g, "-").replace(/[^a-z0-9\u0900-\u097f-]/gi, "").toLowerCase() || "node";
  return `${prefix}-${index}-${slug}`;
}

/** Does this title read as a classification / types enumeration? */
function isClassificationTitle(title: string): boolean {
  const t = title.toLowerCase();
  return /classification|classifications|types of|kinds of|categories of|taxonomy/.test(t);
}

/**
 * The topic's own types, taken from its syllabus title. Returns [] when the
 * title carries no enumerable classification (a plain concept title).
 */
function typesFromTitle(topicTitle: string): string[] {
  if (!isClassificationTitle(topicTitle)) return [];
  const parts = splitTopicTitle(topicTitle)
    .map(clean)
    .filter((part) => part.length > 2 && part.toLowerCase() !== clean(topicTitle).toLowerCase());
  if (parts.length >= 2) return parts.slice(0, MAX_TYPES);
  // "and"-joined titles ("Friction and types of friction"): the syllabus
  // splitter keeps those as one phrase, so split on the joining words here.
  const joined = clean(topicTitle)
    .split(/\s+(?:and|&|\/|\+)\s+/i)
    .map(clean)
    .filter((part) => part.length > 2 && !/^types? of$/i.test(part));
  return joined.length >= 2 ? joined.slice(0, MAX_TYPES) : [];
}

/**
 * Unit-level classification tree: every chapter topic of the unit becomes a
 * branch of the unit's classification, grouped by the kind of material it
 * carries (classification / derivation / definition / law / application /
 * concept) and ordered by curriculum position. Pure and deterministic — no
 * facts are invented, every leaf is the unit's own syllabus topic title.
 */
export type TopicClassBucket =
  | "classification"
  | "derivation"
  | "definition"
  | "law"
  | "application"
  | "concept";

const BUCKET_META: Record<TopicClassBucket, { label: string; hint: string }> = {
  classification: { label: "Classification & types", hint: "Topics that classify a concept into kinds" },
  derivation: { label: "Derivations & relations", hint: "Topics that derive or relate quantities" },
  definition: { label: "Definitions & concepts", hint: "Topics that define what something is" },
  law: { label: "Laws, rules & principles", hint: "Topics stating the governing law or rule" },
  application: { label: "Applications & phenomena", hint: "Topics applying the concept to real phenomena" },
  concept: { label: "Core concepts & study", hint: "Everything else, in curriculum order" },
};

const BUCKET_ORDER: TopicClassBucket[] = [
  "classification",
  "law",
  "derivation",
  "definition",
  "application",
  "concept",
];

/** Which bucket a topic title belongs to (curriculum order preserved inside). */
export function classifyTopicTitle(title: string): TopicClassBucket {
  const t = title.toLowerCase();
  if (/classification|classifications|types of|kinds of|categories of|taxonomy|classification of/.test(t)) return "classification";
  if (/\b(law|law of|rule|rule of|principle|principle of|theorem)\b/.test(t)) return "law";
  if (/deriv|deduc|proof|prove|relation between|relationship between|depend/.test(t)) return "derivation";
  if (/definition|meaning|what is|basic concept|concept of|fundamental|introduction/.test(t)) return "definition";
  if (/application|applications|use of|uses of|effect|effects|phenomenon|phenomena|practice|experiment/.test(t)) return "application";
  return "concept";
}

/**
 * Unit → chapters classification tree. One branch per bucket that carries at
 * least two topics; single-topic buckets stay as their own one-leaf branch so
 * no topic silently disappears from the diagram.
 */
export function buildUnitClassificationTree(
  unitTitle: string,
  topics: Array<{ title: string; slug: string }>,
): MindmapNode | null {
  const cleaned = topics
    .map((t) => ({ ...t, title: clean(t.title) }))
    .filter((t) => t.title.length > 2);
  if (cleaned.length < 2) return null;

  const buckets = new Map<TopicClassBucket, MindmapNode[]>();
  cleaned.forEach((topic, i) => {
    const bucket = classifyTopicTitle(topic.title);
    const arr = buckets.get(bucket) ?? [];
    arr.push({
      id: `uct-${bucket}-${i}-${topic.slug.slice(0, 24)}`,
      label: shorten(topic.title),
    });
    buckets.set(bucket, arr);
  });

  const children = BUCKET_ORDER.flatMap((bucket) => {
    const nodes = buckets.get(bucket);
    if (!nodes || nodes.length === 0) return [];
    return [{
      id: `uct-branch-${bucket}`,
      label: `${BUCKET_META[bucket].label} (${nodes.length})`,
      children: nodes,
    }];
  });
  if (children.length === 0) return null;

  return {
    id: "unit-classification-root",
    label: shorten(unitTitle),
    children,
  };
}

export function buildClassificationTree(input: ClassificationTreeInput): MindmapNode | null {
  const nepali = input.subjectSlug === "nepali";
  const title = clean(input.topicTitle);
  if (!title) return null;

  const rootChildren: MindmapNode[] = [];

  // ── Branch 1: the syllabus's own types for this title ────────────────────
  const types = typesFromTitle(title);
  if (types.length >= 2) {
    rootChildren.push({
      id: nodeId("cls-types", 0, nepali ? "प्रकारहरू" : "Types"),
      label: nepali ? "इस प्रकारको वर्गीकरण" : `Classification — ${types.length} types`,
      children: types.map((type, i) => ({
        id: nodeId("cls-type", i, type),
        label: shorten(type),
      })),
    });
  }

  // ── Branch 2: the chapter's classification order (curriculum order) ──────
  const siblings = (input.unitTopics ?? [])
    .map(clean)
    .filter((t) => t && t.toLowerCase() !== title.toLowerCase())
    .slice(0, MAX_SIBLINGS);
  if (siblings.length >= 2) {
    rootChildren.push({
      id: nodeId("cls-order", 1, "order"),
      label: input.unitTitle
        ? `${shorten(input.unitTitle, 40)} — classification order`
        : nepali ? "पाठ्यक्रम क्रम" : "Curriculum order of this chapter's topics",
      children: siblings.map((sibling, i) => ({
        id: nodeId("cls-sib", i, sibling),
        label: shorten(sibling),
      })),
    });
  }

  // ── Branch 3: related topics authored in the concept JSON ────────────────
  const related = (input.related ?? [])
    .map(clean)
    .filter((r) => r && r.toLowerCase() !== title.toLowerCase())
    .slice(0, MAX_RELATED);
  if (related.length > 0) {
    rootChildren.push({
      id: nodeId("cls-related", 2, "related"),
      label: nepali ? "सम्बन्धित विषय" : "Related topics",
      children: related.map((r, i) => ({
        id: nodeId("cls-rel", i, r),
        label: shorten(r),
      })),
    });
  }

  if (rootChildren.length === 0) return null;
  return {
    id: "classification-tree-root",
    label: title.length > 64 ? `${title.slice(0, 63).trimEnd()}…` : title,
    children: rootChildren,
  };
}