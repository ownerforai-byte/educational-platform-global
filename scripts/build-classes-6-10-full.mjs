#!/usr/bin/env node

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.join(__dirname, "..");

console.log("════════════════════════════════════════════════════════════════");
console.log("BUILD CLASSES 6-10: Complete Platform Structure");
console.log("════════════════════════════════════════════════════════════════");
console.log("");

// Read curriculum JSON
const curriculumPath = path.join(repoRoot, "NEB_CURRICULUM_STRUCTURE.json");
const curriculum = JSON.parse(fs.readFileSync(curriculumPath, "utf-8"));

const classes = curriculum.classes;
const contentRoot = path.join(repoRoot, "content", "notes", "concepts");
const subdirs = ["concepts", "formula", "notes", "pyqs", "sets", "examples", "mindmap", "rails"];

console.log("LEVEL 2: CREATING DIRECTORY STRUCTURE");
console.log("────────────────────────────────────────");

let dirCount = 0;

classes.forEach((classObj) => {
  const classNum = classObj.classNumeral;
  const classDir = path.join(contentRoot, `class-${classNum}`);
  let subjectCount = 0;
  let unitCount = 0;

  classObj.subjects.forEach((subject) => {
    const subjectDir = path.join(classDir, subject.subjectSlug);

    if (!fs.existsSync(subjectDir)) {
      fs.mkdirSync(subjectDir, { recursive: true });
      dirCount++;
    }

    subject.units.forEach((unit) => {
      const unitDir = path.join(subjectDir, unit.unitSlug);
      unitCount++;

      subdirs.forEach((subdir) => {
        const fullPath = path.join(unitDir, subdir);
        if (!fs.existsSync(fullPath)) {
          fs.mkdirSync(fullPath, { recursive: true });
          dirCount++;
        }
      });

      const placeholderNotePath = path.join(unitDir, "notes", "_placeholder.json");
      if (!fs.existsSync(placeholderNotePath)) {
        const placeholder = {
          title: unit.unitTitle,
          unitSlug: unit.unitSlug,
          topics: unit.sampleTopics || [],
          notes: "Placeholder - content to be added",
          createdAt: new Date().toISOString(),
        };
        fs.writeFileSync(placeholderNotePath, JSON.stringify(placeholder, null, 2));
      }
    });

    subjectCount++;
  });

  console.log(`✓ Class ${classNum}: ${subjectCount} subjects, ${unitCount} units`);
});

console.log("");
console.log(`✅ Level 2 Complete: ${dirCount} directories created`);
console.log("");
console.log("════════════════════════════════════════════════════════════════");
console.log("✅ DIRECTORIES SUCCESSFULLY CREATED");
console.log("════════════════════════════════════════════════════════════════");
