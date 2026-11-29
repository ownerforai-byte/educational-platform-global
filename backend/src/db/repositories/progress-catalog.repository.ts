import { getAdminClient } from "./base.repository.js";

interface ClassRow {
  id: string;
  slug: string;
  name: string;
}

interface SubjectRow {
  id: string;
  class_id: string;
  slug: string;
  name: string;
}

interface ChapterRow {
  id: string;
  subject_id: string;
  slug: string;
  title: string;
}

interface TopicRow {
  id: string;
  chapter_id: string;
  slug: string;
  title: string;
}

export async function listProgressCatalogRows(): Promise<{
  classes: ClassRow[];
  subjects: SubjectRow[];
  chapters: ChapterRow[];
  topics: TopicRow[];
}> {
  const db = getAdminClient();
  const [classes, subjects, chapters, topics] = await Promise.all([
    db.from("classes").select("id, slug, name").eq("is_active", true).order("order", { ascending: true }),
    db.from("subjects").select("id, class_id, slug, name").eq("is_active", true).order("order", { ascending: true }),
    db.from("chapters").select("id, subject_id, slug, title").eq("is_active", true).order("order", { ascending: true }),
    db.from("topics").select("id, chapter_id, slug, title").eq("is_active", true).order("order", { ascending: true }),
  ]);
  if (classes.error) throw classes.error;
  if (subjects.error) throw subjects.error;
  if (chapters.error) throw chapters.error;
  if (topics.error) throw topics.error;
  return {
    classes: (classes.data ?? []) as ClassRow[],
    subjects: (subjects.data ?? []) as SubjectRow[],
    chapters: (chapters.data ?? []) as ChapterRow[],
    topics: (topics.data ?? []) as TopicRow[],
  };
}
