"use client";

import { useEffect, useState } from "react";
import { NOTES_CDN_BASE_URL } from "@rn/shared/constants";
import {
  createNotesRepository,
  NotesOfflineUncachedError,
  type ChapterNotePayload,
  type NebChapterPayload,
  type NotesCacheStats,
  type NotesManifest,
  type NotesRepository,
} from "@rn/shared/notes";

let singleton: NotesRepository | null = null;

/** Singleton client repository shared across the web app and Android WebView. */
export function getNotesRepository(): NotesRepository {
  if (!singleton) {
    singleton = createNotesRepository({
      cdnBaseUrl: NOTES_CDN_BASE_URL,
    });
  }
  return singleton;
}

export const notesRepository: NotesRepository = createNotesRepository({
  cdnBaseUrl: NOTES_CDN_BASE_URL,
});

export function formatNotesBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

export function useNotesManifest(): {
  manifest: NotesManifest | null;
  loading: boolean;
} {
  const [manifest, setManifest] = useState<NotesManifest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void notesRepository
      .getManifest({
        onUpdate: (fresh) => {
          if (!cancelled) setManifest(fresh);
        },
      })
      .then((initial) => {
        if (!cancelled) {
          setManifest(initial);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { manifest, loading };
}

export function useChapterNote(
  gradeOrClassSlug: number | string,
  subjectSlug: string,
  chapterSlug: string,
  retryKey = 0,
): {
  chapter: ChapterNotePayload | null;
  loading: boolean;
  offlineUncached: boolean;
  error: Error | null;
} {
  const [chapter, setChapter] = useState<ChapterNotePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [offlineUncached, setOfflineUncached] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setOfflineUncached(false);
    setError(null);

    void notesRepository
      .getChapterByCoords(gradeOrClassSlug, subjectSlug, chapterSlug)
      .then((res) => {
        if (!cancelled) {
          setChapter(res.data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const e = err instanceof Error ? err : new Error(String(err));
        setOfflineUncached(err instanceof NotesOfflineUncachedError);
        setError(e);
        setChapter(null);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [gradeOrClassSlug, subjectSlug, chapterSlug, retryKey]);

  return { chapter, loading, offlineUncached, error };
}

export function useNebChapter(
  subjectSlug: string,
  unitId: string,
  retryKey = 0,
): {
  chapter: NebChapterPayload | null;
  loading: boolean;
  offlineUncached: boolean;
  error: Error | null;
} {
  const [chapter, setChapter] = useState<NebChapterPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [offlineUncached, setOfflineUncached] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setOfflineUncached(false);
    setError(null);

    void notesRepository
      .getNebChapter(subjectSlug, unitId)
      .then((res) => {
        if (!cancelled) {
          setChapter(res.data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const e = err instanceof Error ? err : new Error(String(err));
        setOfflineUncached(err instanceof NotesOfflineUncachedError);
        setError(e);
        setChapter(null);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [subjectSlug, unitId, retryKey]);

  return { chapter, loading, offlineUncached, error };
}

export function useNoteMediaUrl(src: string | undefined): {
  url: string | null;
  loading: boolean;
} {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(src));

  useEffect(() => {
    if (!src) {
      setUrl(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);

    void notesRepository
      .resolveMediaUrl(src)
      .then((resolved) => {
        if (!cancelled) {
          setUrl(resolved);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUrl(null);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [src]);

  return { url, loading };
}

export type { NotesCacheStats };
export { NotesOfflineUncachedError };
