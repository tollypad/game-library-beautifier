import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import type { PlannedArtworkBatch, PlannedArtworkFileOperation, SteamInstalledGame } from "../../types";
import {
  buildArtworkStagingDirectoryPath,
  buildStagedArtworkFilePath,
  stageArtworkDownloads,
  validateArtworkSourceUrl
} from "../stageArtworkDownloads";

const tempDirectories: string[] = [];

async function createTempDirectory(): Promise<string> {
  const tempDirectory = await mkdtemp(path.join(os.tmpdir(), "top10-stage-"));
  tempDirectories.push(tempDirectory);
  return tempDirectory;
}

afterEach(async () => {
  await Promise.all(tempDirectories.splice(0).map((dirPath) => rm(dirPath, { recursive: true, force: true })));
});

const game: SteamInstalledGame = {
  appId: 570,
  title: "Dota 2",
  libraryPath: "/Steam"
};

const operation: PlannedArtworkFileOperation = {
  appId: 570,
  kind: "grid",
  sourceUrl: "https://example.com/grid.png",
  targetPath: "/Steam/userdata/123/config/grid/570p.png",
  backupPath: "/Backups/steam-grid/123/570/570p.png",
  fileExtension: "png"
};

const batch: PlannedArtworkBatch = {
  game,
  gridDirectoryPath: "/Steam/userdata/123/config/grid",
  backupDirectoryPath: "/Backups/steam-grid/123/570",
  operations: [operation]
};

describe("validateArtworkSourceUrl", () => {
  it("accepts https source urls", () => {
    expect(validateArtworkSourceUrl("https://example.com/file.png").toString()).toBe(
      "https://example.com/file.png"
    );
  });

  it("rejects non-https source urls", () => {
    expect(() => validateArtworkSourceUrl("http://example.com/file.png")).toThrow(/HTTPS/);
  });
});

describe("buildArtworkStagingDirectoryPath", () => {
  it("builds a deterministic staging directory beneath the staging root", () => {
    expect(buildArtworkStagingDirectoryPath("/tmp/top10-staging", 570)).toBe("/tmp/top10-staging/570");
  });
});

describe("buildStagedArtworkFilePath", () => {
  it("stages downloads using the target file basename", () => {
    expect(buildStagedArtworkFilePath("/tmp/top10-staging/570", "/Steam/userdata/123/config/grid/570p.png")).toBe(
      "/tmp/top10-staging/570/570p.png"
    );
  });
});

describe("stageArtworkDownloads", () => {
  it("downloads artwork into the staging directory", async () => {
    const stagingRootPath = await createTempDirectory();
    const fetchImplementation = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(new Uint8Array([1, 2, 3, 4]), {
        status: 200,
        headers: {
          "content-type": "image/png",
          "content-length": "4"
        }
      })
    );

    const result = await stageArtworkDownloads(batch, stagingRootPath, {
      fetchImplementation,
      maxDownloadBytes: 1024,
      requestTimeoutMs: 5000
    });

    expect(result.stagingDirectoryPath).toBe(path.join(stagingRootPath, "570"));
    expect(result.downloads).toHaveLength(1);
    await expect(readFile(result.downloads[0]!.stagedFilePath)).resolves.toEqual(Buffer.from([1, 2, 3, 4]));
  });

  it("rejects oversized downloads using the content-length header", async () => {
    const stagingRootPath = await createTempDirectory();
    const fetchImplementation = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(new Uint8Array([1, 2, 3, 4]), {
        status: 200,
        headers: {
          "content-type": "image/png",
          "content-length": "9999"
        }
      })
    );

    await expect(
      stageArtworkDownloads(batch, stagingRootPath, {
        fetchImplementation,
        maxDownloadBytes: 10,
        requestTimeoutMs: 5000
      })
    ).rejects.toThrow(/maximum size/);
  });

  it("rejects content-type mismatches against the planned file extension", async () => {
    const stagingRootPath = await createTempDirectory();
    const fetchImplementation = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(new Uint8Array([1, 2, 3, 4]), {
        status: 200,
        headers: {
          "content-type": "image/webp",
          "content-length": "4"
        }
      })
    );

    await expect(
      stageArtworkDownloads(batch, stagingRootPath, {
        fetchImplementation,
        maxDownloadBytes: 1024,
        requestTimeoutMs: 5000
      })
    ).rejects.toThrow(/content type mismatch/);
  });
});