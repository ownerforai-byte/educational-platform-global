"use client";

import type { NebEducationStreamPdf } from "@/lib/streams/nebeducation-catalog";
import {
  DriveSolutionStreamBlocks,
  type DriveSolutionStreamPdf,
} from "@/components/content/drive-solution-stream-blocks";

export function NebEducationStreamBlocks({
  pdfs,
  unitTitle,
}: {
  pdfs: NebEducationStreamPdf[];
  unitTitle?: string;
}) {
  return (
    <DriveSolutionStreamBlocks
      pdfs={pdfs as DriveSolutionStreamPdf[]}
      unitTitle={unitTitle}
      heading="NEB Education · books & notes (Class 11)"
      footerLabel="NEB Education PDF · read in place"
      accent="violet"
    />
  );
}
