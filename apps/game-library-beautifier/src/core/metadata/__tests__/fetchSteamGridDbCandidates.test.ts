import { describe, expect, it, vi } from "vitest";

import { MemoryStorageAdapter } from "@top10/shared-storage";

import {
  readSteamGridDbApiKeyFromEnv,
  SteamGridDbCandidateService
} from "../fetchSteamGridDbCandidates";
import { StorageBackedSteamGridDbCache } from "../steamGridDbCache";
import type { MetadataCandidate } from "../../types";

describe("SteamGridDbCandidateService", () => {
  it("returns cached candidates without calling fetch", async () => {
    const storage = new MemoryStorageAdapter<MetadataCandidate[]>();
    const cache = new StorageBackedSteamGridDbCache(storage);
    const cachedCandidates: MetadataCandidate[] = [
      {
        id: "cached-grid",
        appId: 570,
        kind: "grid",
        remoteUrl: "https://example.com/cached.png",
        width: 600,
        height: 900,
        mimeType: "image/png"
      }
    ];

    await cache.write(570, "grid", cachedCandidates);
    const fetchImplementation = vi.fn<typeof fetch>();
    const service = new SteamGridDbCandidateService({
      apiKey: "token",
      cache,
      fetchImplementation
    });

    await expect(service.getCandidates(570, "grid")).resolves.toEqual(cachedCandidates);
    expect(fetchImplementation).not.toHaveBeenCalled();
  });

  it("fetches, normalizes, and caches remote results on a cache miss", async () => {
    const storage = new MemoryStorageAdapter<MetadataCandidate[]>();
    const cache = new StorageBackedSteamGridDbCache(storage);
    const fetchImplementation = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: [
            {
              id: 77,
              score: 33,
              width: 600,
              height: 900,
              mime: "image/png",
              url: "https://example.com/grid.png",
              author: {
                name: "artist"
              }
            }
          ]
        }),
        {
          status: 200,
          headers: {
            "content-type": "application/json"
          }
        }
      )
    );

    const service = new SteamGridDbCandidateService({
      apiKey: "token",
      cache,
      fetchImplementation
    });

    const result = await service.getCandidates(570, "grid");

    expect(result).toEqual([
      {
        id: "sgdb-grid-77",
        appId: 570,
        kind: "grid",
        remoteUrl: "https://example.com/grid.png",
        width: 600,
        height: 900,
        mimeType: "image/png",
        authorName: "artist",
        likes: 33,
        animated: false,
        nsfw: false
      }
    ]);
    await expect(cache.read(570, "grid")).resolves.toEqual(result);
    expect(fetchImplementation).toHaveBeenCalledTimes(1);
  });

  it("throws when no API key is available and the cache is empty", async () => {
    const cache = new StorageBackedSteamGridDbCache(new MemoryStorageAdapter<MetadataCandidate[]>());
    const service = new SteamGridDbCandidateService({
      cache,
      fetchImplementation: vi.fn<typeof fetch>()
    });

    await expect(service.getCandidates(10, "hero")).rejects.toThrow(
      /SteamGridDB API key is required/
    );
  });

  it("throws when the SteamGridDB request fails", async () => {
    const cache = new StorageBackedSteamGridDbCache(new MemoryStorageAdapter<MetadataCandidate[]>());
    const fetchImplementation = vi.fn<typeof fetch>().mockResolvedValue(
      new Response("forbidden", { status: 403 })
    );
    const service = new SteamGridDbCandidateService({
      apiKey: "token",
      cache,
      fetchImplementation
    });

    await expect(service.getCandidates(10, "icon", { forceRefresh: true })).rejects.toThrow(
      /status 403/
    );
  });
});

describe("readSteamGridDbApiKeyFromEnv", () => {
  it("returns a trimmed api key and rejects blank values", () => {
    expect(readSteamGridDbApiKeyFromEnv({ STEAMGRIDDB_API_KEY: "  abc123  " })).toBe("abc123");
    expect(readSteamGridDbApiKeyFromEnv({ STEAMGRIDDB_API_KEY: "   " })).toBeNull();
  });
});
