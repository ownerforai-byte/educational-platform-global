/**
 * Shared kit for unit concept packs.
 *
 * The registry (`UNIT_CONCEPTS` in visual-concept-map.tsx) and the packs
 * authored in separate modules (unit-concepts-extra.ts) both build their
 * entries with these helpers, so the shape stays identical wherever a pack
 * lives. Pure data + tiny constructors: no React, no Three.js.
 */

import type { ConceptAnnotation } from "@/components/lab/schematic-concepts";
import type { MindMapBranch } from "@/components/lab/topic-mindmap";
import type { UnitDepth, LeafDepth } from "./mindmap-depth";

export interface UnitConcept {
  /** Human name shown in the schematic status line. */
  name: string;
  /** One-line "what this drawing shows". */
  summary: string;
  annotations: ConceptAnnotation[];
  /** Plain-SVG sketch (rendered inside the 900×520 viewBox). */
  renderSvg: () => React.ReactNode;
  /** Mindmap branches for the same unit. */
  branches: MindMapBranch[];
  /**
   * Unit-level depth: the exceptional cases / exam-asked / traps that apply
   * to the whole unit rather than to a single leaf. Attached by
   * `getUnitConcept`; absent for units with no authored pack.
   */
  depth?: UnitDepth;
}

/**
 * Merge a leaf's depth pack onto it without mutating the registry: the
 * registry objects are module-level constants shared across every render, so
 * they must stay pristine.
 */
export function withDepth(node: MindMapBranch["subBranches"][number]["nodes"][number], pack?: LeafDepth) {
  if (!pack) return node;
  return {
    ...node,
    keyFacts: pack.keyFacts,
    edgeCases: pack.edgeCases,
    examAsked: pack.examAsked,
    commonMistakes: pack.commonMistakes,
  };
}

/** Apply a unit's depth pack to a copy of its branch tree. */
export function applyDepth(branches: MindMapBranch[], depth?: UnitDepth): MindMapBranch[] {
  if (!depth?.leaves) return branches;
  return branches.map((b) => ({
    ...b,
    subBranches: b.subBranches.map((sb) => ({
      ...sb,
      nodes: sb.nodes.map((n) => withDepth(n, depth.leaves?.[n.id])),
    })),
    nodes: b.nodes.map((n) => withDepth(n, depth.leaves?.[n.id])),
  }));
}

export const C = {
  red: "#ef4444",
  blue: "#38bdf8",
  purple: "#a855f7",
  green: "#10b981",
  amber: "#f59e0b",
  gray: "#94a3b8",
  slate: "#64748b",
};

/** Shared color helper so branch objects stay terse. */
export function br(
  id: string,
  category: string,
  color: string,
  angle: number,
  orderIndex: number,
  subBranches: MindMapBranch["subBranches"],
  classLevel: "Class 11" | "Class 12" = "Class 11",
): MindMapBranch {
  return {
    id,
    category,
    color,
    bgColor: `${color}26`,
    borderColor: color,
    angle,
    classLevel,
    orderIndex,
    subBranches,
    nodes: [],
  };
}

/** Leaf helper. */
export function leaf(
  id: string,
  title: string,
  description: string,
  formula: string,
  examFact: string,
  orderIndex: number,
  formulaLatex?: string,
  highYield = true,
) {
  return {
    id,
    title,
    description,
    formula,
    formulaLatex,
    examFact,
    highYield,
    orderIndex,
  };
}

/** Sub-branch helper. */
export function sub(
  id: string,
  title: string,
  description: string,
  nodes: ReturnType<typeof leaf>[],
  orderIndex = 1,
) {
  return { id, title, description, nodes, orderIndex };
}
