import { expect, it, vi } from "vitest";
import { queueSignIn, deliverSignIn } from "../../src/services/sign-in-mail.js";
import { sendMail } from "../../src/utils/mailer.js";

vi.mock("../../src/utils/mailer.js", () => ({ sendMail: vi.fn(async () => ({ sent: true })) }));
vi.mock("../../src/storage/firebase-admin.js", () => {
  const docs = new Map<string, object>();
  const ref = (key: string) => ({
    get: () => ({ data: () => docs.get(key) }),
    set: (value: object) => docs.set(key, { ...docs.get(key), ...value }),
  });
  const tx = {
    get: (r: ReturnType<typeof ref>) => r.get(),
    set: (r: ReturnType<typeof ref>, value: object) => r.set(value),
  };
  return { getFirestore: () => ({
    collection: (name: string) => ({ doc: (id: string) => ref(name + "/" + id) }),
    runTransaction: (fn: (t: typeof tx) => unknown) => fn(tx),
  }) };
});

it("alerts once per authenticated session even on token refresh and function retry", async () => {
  const queue = (auth_time: number, iat: number) => queueSignIn("alice", "alice@example.org",
    "header." + Buffer.from(JSON.stringify({ auth_time, iat })).toString("base64url") + ".signature");
  const first = await queue(1, 1);
  await deliverSignIn(first);
  await deliverSignIn(await queue(1, 2));
  expect(sendMail).toHaveBeenCalledTimes(1);
  expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({
    to: "ravikisan1814@gmail.com", text: expect.stringContaining("Email: alice@example.org"),
  }));
  await deliverSignIn(await queue(3, 3));
  expect(sendMail).toHaveBeenCalledTimes(2);
});
