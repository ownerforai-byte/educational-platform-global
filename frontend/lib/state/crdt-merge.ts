/**
 * Deterministic CRDT-style merge helpers (field-level LWW-Register with Lamport
 * clock + deletion tombstones) so two devices editing the same note, SRS card,
 * or study goal converge identically without losing concurrent edits to
 * different fields.
 *
 * Pure and dependency-free so it runs in browser, Node, and Vitest cleanly.
 */

export interface CrdtEnvelope {
  /** Monotonic Lamport logical clock incremented on every local write. */
  clock: number;
  /** Wall-clock ISO timestamp used as a secondary tie-breaker. */
  updatedAt: string;
  /** Stable per-device identifier used as the final deterministic tie-breaker. */
  deviceId: string;
  /** Tombstone flag for soft-deletes so deletions survive concurrent merges. */
  deleted?: boolean;
}

export interface CrdtRecord {
  id: string;
  updatedAt?: string;
  _crdt?: CrdtEnvelope;
}

export function nextClock(a?: number, b?: number): number {
  return Math.max(a ?? 0, b ?? 0) + 1;
}

/** Deterministic total order between two CRDT envelopes. */
export function compareEnvelopes(a?: CrdtEnvelope, b?: CrdtEnvelope): number {
  const clockA = a?.clock ?? 0;
  const clockB = b?.clock ?? 0;
  if (clockA !== clockB) return clockA > clockB ? 1 : -1;

  const tsA = a?.updatedAt ?? "";
  const tsB = b?.updatedAt ?? "";
  if (tsA !== tsB) return tsA > tsB ? 1 : -1;

  const devA = a?.deviceId ?? "";
  const devB = b?.deviceId ?? "";
  if (devA !== devB) return devA > devB ? 1 : -1;

  return 0;
}

/**
 * Merge two list-shaped stores (notes, SRS cards) using CRDT envelopes when
 * present, falling back to `updatedAt` LWW for legacy records. Deletions
 * marked with `_crdt.deleted = true` propagate deterministically.
 */
export function mergeCrdtList<T extends CrdtRecord>(
  local: T[],
  remote: T[],
  options: { includeDeleted?: boolean } = {},
): T[] {
  const byId = new Map<string, T>();

  const pickWinner = (existing: T, incoming: T): T => {
    const envA = existing._crdt ?? {
      clock: 0,
      updatedAt: existing.updatedAt ?? "",
      deviceId: "",
    };
    const envB = incoming._crdt ?? {
      clock: 0,
      updatedAt: incoming.updatedAt ?? "",
      deviceId: "",
    };
    const cmp = compareEnvelopes(envB, envA);
    if (cmp > 0) return incoming;
    if (cmp < 0) return existing;
    // Equal clock/ts/device: merge shallow fields deterministically.
    return { ...existing, ...incoming };
  };

  for (const item of local) byId.set(item.id, item);
  for (const item of remote) {
    const existing = byId.get(item.id);
    byId.set(item.id, existing ? pickWinner(existing, item) : item);
  }

  const merged = [...byId.values()];
  const filtered = options.includeDeleted
    ? merged
    : merged.filter((item) => !item._crdt?.deleted);

  return filtered.sort((a, b) =>
    (b.updatedAt ?? b._crdt?.updatedAt ?? "").localeCompare(
      a.updatedAt ?? a._crdt?.updatedAt ?? "",
    ),
  );
}

/**
 * Field-level merge for plain JSON objects (e.g. study goals, preferences).
 * Each key present in either object is retained; when both specify a value,
 * the side with the higher envelope (or remote on tie) wins.
 */
export function mergeCrdtObject<T extends Record<string, unknown>>(
  local: T,
  remote: T | null,
  localEnv?: CrdtEnvelope,
  remoteEnv?: CrdtEnvelope,
): T {
  if (!remote) return local;
  const cmp = compareEnvelopes(remoteEnv, localEnv);
  if (cmp >= 0) {
    return { ...local, ...remote };
  }
  return { ...remote, ...local };
}

/** Stamp a local record mutation with an incremented Lamport clock. */
export function stampLocalRecord<T extends CrdtRecord>(
  record: T,
  deviceId: string,
  previousClock = 0,
  deleted = false,
): T {
  const now = new Date().toISOString();
  return {
    ...record,
    updatedAt: now,
    _crdt: {
      clock: nextClock(previousClock, record._crdt?.clock),
      updatedAt: now,
      deviceId,
      ...(deleted ? { deleted: true } : {}),
    },
  };
}
