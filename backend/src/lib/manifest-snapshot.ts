import { mkdir, readFile, stat, writeFile } from "fs/promises";
import path from "path";

/**
 * Disk snapshot for the generated content manifest (the 38MB inline-payload
 * JSON at `frontend/public/data/content/manifest.json`).
 *
 * WHY: re-reading + JSON.parsing ~38MB costs seconds of event-loop work. The
 * in-process cache (lib/cache.ts) already absorbs repeats, but a process
 * restart or a TTL expiry still paid that cost on a live request. This
 * snapshot stores the PARSED manifest as a compact sidecar next to the
 * backend build, keyed by the source file's mtime + size: same source →
 * millisecond load with zero parse; changed source → rebuild once, rewrite.
 *
 * The snapshot is a pure accelerator: any read/write failure degrades to the
 * normal source path, never an error.
 */

/** Where the sidecar lives (override in tests via CONTENT_SNAPSHOT_DIR). */
export function snapshotDir(): string {
  return process.env.CONTENT_SNAPSHOT_DIR
    ? path.resolve(process.env.CONTENT_SNAPSHOT_DIR)
    : path.join(process.cwd(), ".content-cache");
}

interface SnapshotKey {
  sourcePath: string;
  mtimeMs: number;
  size: number;
}

function keyFile(dir: string): string {
  return path.join(dir, "manifest-key.json");
}

function snapshotFile(dir: string): string {
  return path.join(dir, "manifest.json");
}

/** True when the sidecar matches the source file's current mtime + size. */
async function snapshotIsCurrent(dir: string, sourcePath: string): Promise<boolean> {
  try {
    const [keyRaw, snapStat, srcStat] = await Promise.all([
      readFile(keyFile(dir), "utf-8"),
      stat(snapshotFile(dir)),
      stat(sourcePath),
    ]);
    const key = JSON.parse(keyRaw) as SnapshotKey;
    return (
      key.sourcePath === sourcePath &&
      key.mtimeMs === srcStat.mtimeMs &&
      key.size === srcStat.size &&
      snapStat.size > 0
    );
  } catch {
    return false;
  }
}

/**
 * Load the parsed manifest: sidecar when current, otherwise parse the source
 * file and (re)write the sidecar. Never throws — returns null when neither
 * the snapshot nor the source can be read, so the caller decides the
 * degradation (empty catalog vs. error).
 */
export async function loadManifestSnapshot<T>(sourcePath: string): Promise<T[] | null> {
  const dir = snapshotDir();
  try {
    if (await snapshotIsCurrent(dir, sourcePath)) {
      const raw = await readFile(snapshotFile(dir), "utf-8");
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) return parsed as T[];
    }
  } catch {
    // Snapshot missing/corrupt/stale — fall through to the source.
  }
  try {
    const raw = await readFile(sourcePath, "utf-8");
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return null;
    // Best-effort sidecar write: never let cache plumbing fail a request.
    void (async () => {
      try {
        const src = await stat(sourcePath);
        await mkdir(dir, { recursive: true });
        await writeFile(snapshotFile(dir), JSON.stringify(parsed), "utf-8");
        await writeFile(
          keyFile(dir),
          JSON.stringify({ sourcePath, mtimeMs: src.mtimeMs, size: src.size } satisfies SnapshotKey),
          "utf-8",
        );
      } catch {
        // Disk cache is optional; ignore.
      }
    })();
    return parsed as T[];
  } catch {
    return null;
  }
}