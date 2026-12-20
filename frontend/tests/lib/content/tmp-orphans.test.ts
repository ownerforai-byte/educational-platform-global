import { tmpdir } from "node:os";
import { collectOrphans } from "./orphan-audit";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "vitest";
describe("orphan unit dirs", () => {
  it("lists orphans against syllabus units", () => {
    const output = path.join(tmpdir(), "neb");
    fs.mkdirSync(output, { recursive: true });
    const { orphans: out, syllabus } = collectOrphans();
    fs.writeFileSync(path.join(output, "orphans.json"), JSON.stringify(out, null, 1));
    fs.writeFileSync(
      path.join(output, "syllabus-units.json"),
      JSON.stringify(syllabus, null, 1),
    );
  }, 120_000);
});
