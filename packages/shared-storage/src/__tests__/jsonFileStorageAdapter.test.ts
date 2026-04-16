import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { JsonFileStorageAdapter } from "../index";

const tempDirectories: string[] = [];

async function createTempFilePath(fileName: string): Promise<string> {
  const tempDirectory = await mkdtemp(path.join(os.tmpdir(), "top10-storage-"));
  tempDirectories.push(tempDirectory);
  return path.join(tempDirectory, fileName);
}

afterEach(async () => {
  await Promise.all(tempDirectories.splice(0).map((dirPath) => rm(dirPath, { recursive: true, force: true })));
});

describe("JsonFileStorageAdapter", () => {
  it("persists values across adapter instances", async () => {
    const filePath = await createTempFilePath("store.json");
    const first = new JsonFileStorageAdapter<{ count: number }>(filePath);

    await first.set("alpha", { count: 1 });

    const second = new JsonFileStorageAdapter<{ count: number }>(filePath);
    await expect(second.get("alpha")).resolves.toEqual({ count: 1 });
  });

  it("lists keys and removes deleted entries", async () => {
    const filePath = await createTempFilePath("store.json");
    const storage = new JsonFileStorageAdapter<number>(filePath);

    await storage.set("one", 1);
    await storage.set("two", 2);
    await expect(storage.keys()).resolves.toEqual(["one", "two"]);

    await storage.delete("one");
    await expect(storage.keys()).resolves.toEqual(["two"]);
  });

  it("writes JSON content to disk", async () => {
    const filePath = await createTempFilePath("store.json");
    const storage = new JsonFileStorageAdapter<string>(filePath);

    await storage.set("greeting", "hello");

    await expect(readFile(filePath, "utf8")).resolves.toContain('"greeting": "hello"');
  });
});
