// Refresh only published, account-independent mobile pages for Android.
import express from "express";
import { once } from "node:events";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import knowledge from "../src/api/mobile/knowledge.js";
import practice from "../src/api/mobile/practice.js";

async function build() {
  const output = resolve("android-native/app/src/main/assets/mobile");
  const app = express().use(knowledge).use("/practice", practice);
  const server = app.listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("No local port");
    async function save(section: string, name: string, path: string) {
      if (!/^[a-zA-Z0-9_-]+$/.test(name)) throw new Error("Invalid page");
      const res = await fetch("http://127.0.0.1:" + address.port + "/" + section + path);
      if (!res.ok) throw new Error("Failed to render " + section);
      const body = await res.json();
      await mkdir(resolve(output, section), { recursive: true });
      await writeFile(resolve(output, section, name + ".json"), JSON.stringify(body) + "\n");
      return body.data;
    }
    for (const section of ["loksewa", "world-knowledge"]) {
      const index = await save(section, "index", "");
      for (const { slug } of index.sections) await save(section, slug, "/" + slug);
    }
    let cursor = "";
    do {
      const page = await save("practice", cursor || "index", "?limit=20" + (cursor ? "&cursor=" + cursor : ""));
      cursor = page.nextCursor;
    } while (cursor);
  } finally {
    server.close();
  }
}
void build();
