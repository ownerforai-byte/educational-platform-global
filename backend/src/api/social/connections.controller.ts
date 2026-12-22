import { allocateQueueNumber, forwardTicket } from "../../services/support-mail.js";
import { createHash, randomBytes } from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { requireAuth, isOwnerAccount, type AuthedRequest } from "../../middleware/auth.js";
import { asyncHandler } from "../../middleware/asyncHandler.js";
import { supportRequestLimit } from "../../middleware/rateLimit.js";
import { connectionIndex as database } from "../../storage/adapters/connection-index.js";
import { isR2StorageActive, r2Delete } from "../../storage/r2.js";
import { readPage, writePage, type Revision, type Page } from "../../services/connection-storage.js";

const router = Router();
const id = z.string().regex(/^[a-zA-Z0-9_-]{16,64}$/);
const text = z.string().trim().min(1).max(2000);
const command = z.discriminatedUnion("action", [
  z.object({ action: z.literal("invite"), code: z.string().trim().toUpperCase().regex(/^[A-F0-9]{12}$/) }),
  z.object({ action: z.literal("accept"), id }),
  z.object({ action: z.literal("decline"), id }),
  z.object({ action: z.literal("block"), id }),
  z.object({ action: z.literal("ticket"), title: z.string().trim().min(1).max(80), text,
    category: z.enum(["Bug", "Account", "Content", "Payment", "Other"]).default("Other"),
    priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
    details: z.string().max(180).regex(/^[^\r\n]+$/).optional(),
    image: z.string().max(700000).regex(/^\/9j\/[A-Za-z0-9+/]+={0,2}$/).optional(),
  }),
  z.object({ action: z.literal("send"), id, text, challenge: z.boolean().default(false) }),
  z.object({ action: z.literal("close"), id }),
]);
type Room = {
  members: string[]; names: string[]; state: "pending" | "friends" | "blocked" | "open" | "closed";
  number?: number; category?: string; priority?: string;
  ticket: boolean; title: string; updated: number; revision?: Revision; page: number;
};
const hash = (parts: string[]) => createHash("sha256").update(JSON.stringify(parts)).digest("hex");
const rooms = (db: NonNullable<ReturnType<typeof database>>) => db.collection("studyConnections");
const nameOf = (user: AuthedRequest["user"]) => user.fullName?.trim().slice(0, 60) || "Verner student";

export function canRead(room: Room, uid: string, owner: boolean) {
  return room.ticket ? owner || room.members[0] === uid : room.state === "friends" && room.members.includes(uid);
}

router.use(requireAuth, (_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  if (!database()) return res.sendStatus(503);
  next();
});

router.get("/", asyncHandler(async (req, res) => {
  const user = (req as AuthedRequest).user;
  const db = database()!;
  const owner = isOwnerAccount(user);
  const profile = db.collection("studyInvites").doc(hash([user.id]));
  const code = await db.runTransaction(async tx => {
    const record = await tx.get(profile);
    const code = record.get("code") ?? randomBytes(6).toString("hex").toUpperCase();
    if (!record.exists || record.get("name") !== nameOf(user)) {
      tx.set(profile, { code, name: nameOf(user), uid: user.id });
    }
    return code as string;
  });
  const mine = await rooms(db).where("members", "array-contains", user.id).get();
  const queue = owner ? await rooms(db).where("ticket", "==", true).get() : null;
  const all = new Map([...mine.docs, ...(queue?.docs ?? [])].map(d => [d.id, d.data() as Room]));
  const items = [...all].filter(([, r]) => r.state !== "blocked").map(([id, r]) => {
    const first = r.members[0] === user.id;
    return { id, title: r.ticket ? r.title : r.names[first ? 1 : 0], state: r.state,
      ticket: r.ticket, incoming: !first, updated: r.updated, started: !!r.revision,
      student: r.ticket && !first ? r.names[0] : "" };
  }).sort((a, b) => b.updated - a.updated);
  res.json({ code, items });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const user = (req as AuthedRequest).user;
  if (!isR2StorageActive()) return res.sendStatus(503);
  const key = id.safeParse(req.params.id);
  if (!key.success) return res.sendStatus(400);
  const ref = rooms(database()!).doc(key.data);
  const room = (await ref.get()).data() as Room | undefined;
  if (!room || !canRead(room, user.id, isOwnerAccount(user))) return res.sendStatus(404);
  const page = Number(req.query.page ?? room.page);
  if (!Number.isInteger(page) || page < 0 || page > room.page) return res.sendStatus(400);
  if (page === room.page && req.query.since === String(room.updated)) return res.status(204).end();
  const rev = page === room.page ? room.revision : (await ref.collection("pages").doc(String(page)).get()).data() as Revision;
  if (page < room.page && !rev) return res.sendStatus(503);
  const messages = rev ? (await readPage(rev)).messages : [];
  res.json({ page, latest: room.page, updated: room.updated, state: room.state,
    messages: messages.map(({ sender, ...rest }) => ({ ...rest, mine: sender === user.id })) });
}));

router.post("/", (req, res, next) => {
  if (["ticket", "invite"].includes(req.body?.action)) return supportRequestLimit(req, res, next);
  next();
}, asyncHandler(async (req, res) => {
  const parsed = command.safeParse(req.body);
  if (!parsed.success) return res.sendStatus(400);
  const cmd = parsed.data;
  const user = (req as AuthedRequest).user;
  const db = database()!;
  const now = Date.now();
  if (cmd.action === "invite") {
    const peer = (await db.collection("studyInvites").where("code", "==", cmd.code).limit(2).get()).docs;
    if (peer.length !== 1 || peer[0].get("uid") === user.id) return res.sendStatus(404);
    const members = [user.id, peer[0].get("uid") as string];
    const ref = rooms(db).doc(hash([...members].sort()));
    const created = await db.runTransaction(async tx => {
      if ((await tx.get(ref)).exists) return false;
      tx.create(ref, { members, names: [nameOf(user), peer[0].get("name")], state: "pending",
        ticket: false, title: "", updated: now, page: 0 });
      return true;
    });
    return created ? res.json({ id: ref.id }) : res.sendStatus(409);
  }

  // Invitations and friendship state live entirely in Firestore. Message
  // bodies still require private object storage, with no local fallback.
  if ((cmd.action === "send" || cmd.action === "ticket") && !isR2StorageActive()) return res.sendStatus(503);
  const fresh = cmd.action === "ticket";
  const ref = fresh ? rooms(db).doc() : rooms(db).doc(cmd.id);
  const snapshot = await ref.get();
  const room: Room | undefined = fresh ? { members: [user.id], names: [nameOf(user)], state: "open",
    ticket: true, category: cmd.category, priority: cmd.priority,
    number: (await allocateQueueNumber("support")) ?? now, title: cmd.title, updated: now, page: 0 } : snapshot.data() as Room | undefined;
  if (!room) return res.sendStatus(404);
  const updated = Math.max(now, room.updated + 1);
  let obsolete: Revision | undefined;
  let uploaded: Revision | undefined;
  const batch = db.batch();
  const condition = { lastUpdateTime: snapshot.updateTime! };
  if (cmd.action === "accept" || cmd.action === "decline" || cmd.action === "block") {
    if (room.ticket || !room.members.includes(user.id) || room.state === "blocked") return res.sendStatus(404);
    if (cmd.action !== "block" && room.state !== "pending") return res.sendStatus(409);
    if (cmd.action === "accept" && room.members[1] !== user.id) return res.sendStatus(403);
    if (cmd.action === "decline") batch.delete(ref, condition);
    else batch.update(ref, { updated, state: cmd.action === "accept" ? "friends" : "blocked" }, condition);
  } else {
    if (!canRead(room, user.id, isOwnerAccount(user))) return res.sendStatus(404);
    if (room.state === "closed") return res.sendStatus(409);
    if (cmd.action === "close") {
      if (!room.ticket) return res.sendStatus(400);
      batch.update(ref, { state: "closed", updated }, condition);
    } else {
      let page: Page = room.revision ? await readPage(room.revision) : { messages: [] };
      if (room.revision && page.messages.length >= 50) {
        batch.create(ref.collection("pages").doc(String(room.page++)), room.revision);
        page = { messages: [] };
      } else obsolete = room.revision;
      page.messages.push({ sender: user.id, at: updated, text: cmd.text,
        challenge: cmd.action === "send" && !room.ticket && cmd.challenge });
      uploaded = await writePage(page);
      if (fresh) batch.create(ref, { ...room, revision: uploaded, updated });
      else batch.update(ref, { revision: uploaded, updated, page: room.page }, condition);
    }
  }
  // Publish only against the snapshot we read. A concurrent reply or block
  // wins over a stale write. Never delete a revision on an ambiguous timeout.
  try { await batch.commit(); } catch (error) {
    if ([5, 6, 9, 10].includes((error as { code: number }).code)) {
      if (uploaded) await r2Delete(uploaded.path).catch(() => {});
      return res.sendStatus(409);
    }
    throw error;
  }
  if (obsolete) await r2Delete(obsolete.path).catch(() => {});
  // Only committed learner support messages belong in the owner inbox.
  if (room.ticket && room.members[0] === user.id && (fresh || cmd.action === "send")) {
    const forwarded = await forwardTicket(room, ref.id, user, cmd.text,
      fresh ? cmd.details : undefined, fresh ? cmd.image : undefined).catch(() => false);
    if (!forwarded) console.warn("[support] Saved ticket, mail delivery failed", ref.id);
    return res.json({ id: ref.id, forwarded });
  }
  res.json({ id: ref.id });
}));
export default router;
