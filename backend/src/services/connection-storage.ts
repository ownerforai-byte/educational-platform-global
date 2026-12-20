import { createCipheriv, createDecipheriv, randomBytes, randomUUID } from "node:crypto";
import { r2Download, r2Upload } from "../storage/r2.js";

// The existing bucket can serve public curriculum files. Only ciphertext goes
// there. The random key and current revision stay in server-only Firestore.
export type Revision = { path: string; key: string };
export type Letter = { sender: string; text: string; at: number; challenge: boolean };
export type Page = { messages: Letter[] };

export async function writePage(page: Page): Promise<Revision> {
  const path = "connections/" + randomUUID();
  const key = randomBytes(32);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(path));
  const body = Buffer.concat([iv, cipher.update(JSON.stringify(page)), cipher.final(), cipher.getAuthTag()]);
  await r2Upload(path, body, "application/octet-stream", { cacheControl: "private, no-store" });
  return { path, key: key.toString("base64") };
}

export async function readPage(rev: Revision): Promise<Page> {
  const body = (await r2Download(rev.path))?.buffer;
  if (!body) throw new Error("Missing conversation revision");
  const decipher = createDecipheriv("aes-256-gcm", Buffer.from(rev.key, "base64"), body.subarray(0, 12));
  decipher.setAAD(Buffer.from(rev.path));
  decipher.setAuthTag(body.subarray(-16));
  return JSON.parse(Buffer.concat([decipher.update(body.subarray(12, -16)), decipher.final()]).toString());
}
