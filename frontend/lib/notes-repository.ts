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
  const reqKey = `${gradeOrClassSlug}/${subjectSlug}/${chapterSlug}#${retryKey}`;
  const [state, setState] = useState<{
    key: string;
    chapter: ChapterNotePayload | null;
    offlineUncached: boolean;
    error: Error | null;
  }>({ key: "", chapter: null, offlineUncached: false, error: null });

  useEffect(() => {
    let cancelled = false;

    void notesRepository
      .getChapterByCoords(gradeOrClassSlug, subjectSlug, chapterSlug)
      .then((res) => {
        if (!cancelled) {
          setState({ key: reqKey, chapter: res.data, offlineUncached: false, error: null });
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const e = err instanceof Error ? err : new Error(String(err));
        setState({
          key: reqKey,
          chapter: null,
          offlineUncached: err instanceof NotesOfflineUncachedError,
          error: e,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [gradeOrClassSlug, subjectSlug, chapterSlug, retryKey, reqKey]);

  const loading = state.key !== reqKey;
  return {
    chapter: loading ? null : state.chapter,
    loading,
    offlineUncached: loading ? false : state.offlineUncached,
    error: loading ? null : state.error,
  };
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
  const reqKey = `${subjectSlug}/${unitId}#${retryKey}`;
  const [state, setState] = useState<{
    key: string;
    chapter: NebChapterPayload | null;
    offlineUncached: boolean;
    error: Error | null;
  }>({ key: "", chapter: null, offlineUncached: false, error: null });

  useEffect(() => {
    let cancelled = false;

    void notesRepository
      .getNebChapter(subjectSlug, unitId)
      .then((res) => {
        if (!cancelled) {
          setState({ key: reqKey, chapter: res.data, offlineUncached: false, error: null });
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const e = err instanceof Error ? err : new Error(String(err));
        setState({
          key: reqKey,
          chapter: null,
          offlineUncached: err instanceof NotesOfflineUncachedError,
          error: e,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [subjectSlug, unitId, retryKey, reqKey]);

  const loading = state.key !== reqKey;
  return {
    chapter: loading ? null : state.chapter,
    loading,
    offlineUncached: loading ? false : state.offlineUncached,
    error: loading ? null : state.error,
  };
}

export function useNoteMediaUrl(src: string | undefined): {
  url: string | null;
  loading: boolean;
} {
  const [state, setState] = useState<{ key: string; url: string | null }>({ key: "", url: null });

  useEffect(() => {
    if (!src) return;
    let cancelled = false;

    void notesRepository
      .resolveMediaUrl(src)
      .then((resolved) => {
        if (!cancelled) setState({ key: src, url: resolved });
      })
      .catch(() => {
        if (!cancelled) setState({ key: src, url: null });
      });

    return () => {
      cancelled = true;
    };
  }, [src]);

  if (!src) return { url: null, loading: false };
  const loading = state.key !== src;
  return { url: loading ? null : state.url, loading };
}

export type { NotesCacheStats };
export { NotesOfflineUncachedError };
