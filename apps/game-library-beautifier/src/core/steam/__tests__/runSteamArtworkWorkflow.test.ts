import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import type { MetadataCandidate, SteamInstalledGame } from "../../types";
import { runSteamArtworkWorkflow } from "../runSteamArtworkWorkflow";
import type { MetadataCandidateLookupService } from "../../metadata/fetchSteamGridDbCandidates";

const tempDirectories: string[] = [];

async function createTempDirectory(): Promise<string> {
  const tempDirectory = await mkdtemp(path.join(os.tmpdir(), "top10-workflow-"));
  tempDirectories.push(tempDirectory);
  return tempDirectory;
}

afterEach(async () => {
  await Promise.all(tempDirectories.splice(0).map((dirPath) => rm(dirPath, { recursive: true, force: true })));
});

function createLookupService(
  implementation: MetadataCandidateLookupService["getCandidates"]
): MetadataCandidateLookupService {
  return {
    getCandidates: implementation
  };
}

function createCandidate(game: SteamInstalledGame, kind: MetadataCandidate["kind"], likes: number): MetadataCandidate {
  return {
    id: `${kind}-${game.appId}-${likes}`,
    appId: game.appId,
    kind,
    remoteUrl: `https://example.com/${game.appId}/${kind}.png`,
    width: kind === "hero" ? 1920 : 600,
    height: kind === "hero" ? 620 : 900,
    mimeType: "image/png",
    likes
  };
}

const dota2Game: SteamInstalledGame = {
  appId: 570,
  title: "Dota 2",
  libraryPath: "/Steam"
};

const counterStrikeGame: SteamInstalledGame = {
  appId: 730,
  title: "Counter-Strike 2",
  libraryPath: "/Steam"
};

describe("runSteamArtworkWorkflow", () => {
  it("ranks, plans, and stages artwork replacements without applying them", async () => {
    const steamUserDataRoot = await createTempDirectory();
    const backupRootPath = await createTempDirectory();
    const stagingRootPath = await createTempDirectory();
    const metadataService = createLookupService(async (appId, kind) => {
      const game = appId === 570 ? dota2Game : counterStrikeGame;
      return [createCandidate(game, kind, 10), createCandidate(game, kind, 100)];
    });
    const fetchImplementation = vi.fn<typeof fetch>().mockImplementation(async () =>
      new Response(new Uint8Array([1, 2, 3]), {
        status: 200,
        headers: {
          "content-type": "image/png",
          "content-length": "3"
        }
      })
    );

    const result = await runSteamArtworkWorkflow(
      {
        libraryFoldersPath: "/Steam/steamapps/libraryfolders.vdf",
        libraries: [],
        games: [dota2Game],
        summary: {
          title: "scan",
          lines: []
        }
      },
      {
        metadataService,
        steamUserDataRoot,
        steamUserId: "123",
        backupRootPath,
        stagingRootPath,
        selectedKinds: ["grid", "hero"],
        fetchImplementation,
        apply: false
      }
    );

    expect(result.gameResults).toHaveLength(1);
    expect(result.gameResults[0]?.selectedCandidates).toHaveLength(2);
    expect(result.gameResults[0]?.stagedBatch?.downloads).toHaveLength(2);
    expect(result.gameResults[0]?.appliedBatch).toBeUndefined();
    expect(result.summary.lines).toContain("Selected replacements: 2");
  });

  it("applies staged artwork and creates backups when requested", async () => {
    const rootPath = await createTempDirectory();
    const steamUserDataRoot = path.join(rootPath, "userdata");
    const backupRootPath = path.join(rootPath, "backups");
    const stagingRootPath = path.join(rootPath, "staging");
    const targetPath = path.join(steamUserDataRoot, "123", "config", "grid", "570p.png");

    await mkdir(path.dirname(targetPath), { recursive: true });
    await writeFile(targetPath, "old-artwork");

    const metadataService = createLookupService(async () => [createCandidate(dota2Game, "grid", 100)]);
    const fetchImplementation = vi.fn<typeof fetch>().mockImplementation(async () =>
      new Response(new Uint8Array([9, 8, 7]), {
        status: 200,
        headers: {
          "content-type": "image/png",
          "content-length": "3"
        }
      })
    );

    const result = await runSteamArtworkWorkflow(
      {
        libraryFoldersPath: "/Steam/steamapps/libraryfolders.vdf",
        libraries: [],
        games: [dota2Game],
        summary: {
          title: "scan",
          lines: []
        }
      },
      {
        metadataService,
        steamUserDataRoot,
        steamUserId: "123",
        backupRootPath,
        stagingRootPath,
        selectedKinds: ["grid"],
        fetchImplementation,
        apply: true,
        confirmApply: true
      }
    );

    const backupPath = path.join(backupRootPath, "123", "570", "570p.png");
    await expect(readFile(targetPath, "utf8")).resolves.not.toBe("old-artwork");
    await expect(readFile(backupPath, "utf8")).resolves.toBe("old-artwork");
    expect(result.gameResults[0]?.appliedBatch?.operations).toHaveLength(1);
  });

  it("filters processing to the requested app ids", async () => {
    const steamUserDataRoot = await createTempDirectory();
    const backupRootPath = await createTempDirectory();
    const stagingRootPath = await createTempDirectory();
    const metadataService = createLookupService(async (appId, kind) => {
      const game = appId === 570 ? dota2Game : counterStrikeGame;
      return [createCandidate(game, kind, 100)];
    });
    const fetchImplementation = vi.fn<typeof fetch>().mockImplementation(async () =>
      new Response(new Uint8Array([1]), {
        status: 200,
        headers: {
          "content-type": "image/png",
          "content-length": "1"
        }
      })
    );

    const result = await runSteamArtworkWorkflow(
      {
        libraryFoldersPath: "/Steam/steamapps/libraryfolders.vdf",
        libraries: [],
        games: [dota2Game, counterStrikeGame],
        summary: {
          title: "scan",
          lines: []
        }
      },
      {
        metadataService,
        steamUserDataRoot,
        steamUserId: "123",
        backupRootPath,
        stagingRootPath,
        selectedKinds: ["grid"],
        gameAppIds: [730],
        fetchImplementation
      }
    );

    expect(result.processedGames).toEqual([counterStrikeGame]);
    expect(result.gameResults).toHaveLength(1);
    expect(result.gameResults[0]?.game.appId).toBe(730);
  });

  it("uses explicit candidate overrides when they match ranked candidates", async () => {
    const steamUserDataRoot = await createTempDirectory();
    const backupRootPath = await createTempDirectory();
    const stagingRootPath = await createTempDirectory();
    const metadataService = createLookupService(async (_appId, kind) => {
      return [
        { ...createCandidate(dota2Game, kind, 100), id: `${kind}-preferred` },
        { ...createCandidate(dota2Game, kind, 10), id: `${kind}-override`, authorName: "override-artist" }
      ];
    });
    const fetchImplementation = vi.fn<typeof fetch>().mockImplementation(async () =>
      new Response(new Uint8Array([1, 2, 3]), {
        status: 200,
        headers: {
          "content-type": "image/png",
          "content-length": "3"
        }
      })
    );

    const result = await runSteamArtworkWorkflow(
      {
        libraryFoldersPath: "/Steam/steamapps/libraryfolders.vdf",
        libraries: [],
        games: [dota2Game],
        summary: {
          title: "scan",
          lines: []
        }
      },
      {
        metadataService,
        steamUserDataRoot,
        steamUserId: "123",
        backupRootPath,
        stagingRootPath,
        selectedKinds: ["grid"],
        selectedCandidateIdsByGame: {
          570: {
            grid: "grid-override"
          }
        },
        fetchImplementation,
        apply: false
      }
    );

    expect(result.gameResults[0]?.selectedCandidates[0]?.id).toBe("grid-override");
    expect(result.gameResults[0]?.selectedCandidates[0]?.authorName).toBe("override-artist");
  });
});