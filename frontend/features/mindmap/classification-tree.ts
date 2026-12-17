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