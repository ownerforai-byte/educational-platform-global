/**
 * Curriculum & Syllabus Engine — syllabus tree, chapters/topics/notes,
 * resources, progress tracking. Façade over the existing api/ + services/
 * modules (no file moves; see domains/README.md).
 */
export { default as contentRouter } from "../../api/content/index.js";
export { default as v2Router } from "../../api/v2/index.js";
export * as contentService from "../../services/content.service.js";
export * as curriculumCache from "../../lib/cache.js";
