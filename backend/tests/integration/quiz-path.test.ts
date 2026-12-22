import express from "express";
import type { NextFunction, Request, Response } from "express";
import { expect, it, vi } from "vitest";
import router from "../../src/api/platform/quiz-path.js";
import { sendMail } from "../../src/utils/mailer.js";

vi.mock("../../src/middleware/auth.js", () => ({
  requireAuth(req: Request, res: Response, next: NextFunction) {
    if (!req.header("authorization")) return res.sendStatus(401);
    Object.assign(req, { user: { id: req.header("authorization"), email: "test@example.com", tier: "free" } });
    next();
  },
}));
vi.mock("../../src/utils/mailer.js", () => ({sendMail: vi.fn(async () => ({sent:true}))}));
vi.mock("../../src/ai/providers/free-llm-pool.js", () => ({
  configuredFreeLlmProviders: () => [{spec:{name:"nvidia", defaultModel:"test"}}],
  chatCompletionsUrl: () => "mock-nim",
}));
vi.mock("../../src/storage/firebase-admin.js", () => {
  const docs = new Map<string, object>();
  const ref = (key: string) => ({
    get: () => ({data: () => docs.get(key)}),
    set: (value: object) => docs.set(key, {...docs.get(key), ...value}),
  });
  const tx = {
    get: (r: ReturnType<typeof ref>) => r.get(),
    set: (r: ReturnType<typeof ref>, value: object) => r.set(value),
  };
  return { getFirestore: () => ({
    collection: (name:string) => ({doc: (id:string) => ref(name + "/" + id)}),
    runTransaction: (fn: (t: typeof tx) => unknown) => fn(tx),
  }) };
});

it("isolates free users, grades once, and mails only once on function retries", async () => {
  const app = express();
  app.use(express.json(), router);
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>(resolve => server.once("listening", resolve));
  const addr = server.address();
  if (!addr || typeof addr === "string") throw Error("Missing address");
  const http = globalThis.fetch;
  const post = (path: string, body: unknown, account = "alice", cron = "") =>
    http("http://127.0.0.1:" + addr.port + "/" + path, {
      method:"POST", headers:{"content-type":"application/json",authorization:account,"x-community-bot-cron-key":cron},
      body:JSON.stringify(body),
    });
  vi.stubEnv("COMMUNITY_BOT_CRON_KEY","test");
  const questions = Array.from({length:5}, (_,i) => ({
    chapter:0, concept:"c", prompt:String(i), options:["a","b","c","d"], correct:1, explanation:"why",
  }));
  vi.stubGlobal("fetch", async () => globalThis.Response.json({choices:[{message:{content:JSON.stringify({questions})}}]}));
  try {
    const input = {grade:11,subject:"Physics",chapters:["Unit"],difficulty:"Easy",count:5};
    expect((await post("generate",input,"")).status).toBe(401);
    const quiz = await (await post("generate",input)).json();
    expect(quiz.stages).toEqual(["Basics"]);
    const result = {id:quiz.id,answers:[1,1,1,1,-1]};
    expect((await post("finish",result,"bob")).status).toBe(404);
    for (let i=0;i<2;i++) {
      expect(await (await post("finish",result)).json()).toEqual({score:4,rows:["Unit · 4/5 · Basics → Understanding"]});
    }
    expect((await post("report",result)).status).toBe(401);
    for (let i=0;i<2;i++) expect((await post("report",result,"","test")).status).toBe(204);
    expect(sendMail).toHaveBeenCalledTimes(1);
    expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({
      to:"ravikisan1814@gmail.com",subject:"Quiz #1: Physics",text:expect.stringContaining("Account: alice"),
    }));
  } finally {
    server.close();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});
