import { describe, expect, it } from "vitest";

import { MemoryStorageAdapter } from "@top10/shared-storage";

import { StorageBackedSteamGridDbCache } from "../steamGridDbCache";
import type { MetadataCandidate } from "../../types";

describe("StorageBackedSteamGridDbCache", () => {
  it("stores and retrieves metadata candidates by app and artwork kind", async () => {
    const storage = new MemoryStorageAdapter<MetadataCandidate[]>();
    const cache = new StorageBackedSteamGridDbCache(storage);
    const candidates: MetadataCandidate[] = [
      {
        id: "sgdb-grid-1",
        appId: 570,
        kind: "grid",
        remoteUrl: "https://example.com/grid.png",
        width: 600,
        height: 900,
        mimeType: "image/png"
      }
    ];

    await cache.write(570, "grid", candidates);
    await expect(cache.read(570, "grid")).resolves.toEqual(candidates);
    await expect(cache.read(570, "hero")).resolves.toBeNull();
  });
});
