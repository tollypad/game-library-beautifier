import { describe, expect, it, vi } from "vitest";

import type { GameLibraryWorkflowRequest } from "../../shell/workflowBridge";

const readApiKey = vi.fn(async () => "saved-token");

vi.mock("electron", () => ({
  ipcMain: {
    handle: vi.fn()
  }
}));

vi.mock("@top10/shared-storage", () => ({
  JsonFileStorageAdapter: vi.fn().mockImplementation(() => ({}))
}));

vi.mock("../../core/metadata/steamGridDbCache", () => ({
  StorageBackedSteamGridDbCache: vi.fn().mockImplementation(() => ({}))
}));

vi.mock("../../core/metadata/fetchSteamGridDbCandidates", () => ({
  readSteamGridDbApiKeyFromEnv: vi.fn(() => "token"),
  SteamGridDbCandidateService: vi.fn().mockImplementation(() => ({}))
}));

vi.mock("../../core/steam/runSteamArtworkWorkflow", () => ({
  runSteamArtworkWorkflowFromLibraryFolders: vi.fn(async () => ({
    scanResult: {
      libraryFoldersPath: "/Steam/steamapps/libraryfolders.vdf",
      libraries: [],
      games: [],
      summary: { title: "scan", lines: [] }
    },
    processedGames: [{ appId: 570, title: "Dota 2", libraryPath: "/Steam" }],
    gameResults: [
      {
        game: { appId: 570, title: "Dota 2", libraryPath: "/Steam" },
        metadataFailures: [{ kind: "hero", provider: "steamgriddb", message: "rate limited" }],
        rankedCandidates: {
          grid: [
            {
              id: "grid-1",
              appId: 570,
              kind: "grid",
              remoteUrl: "https://example.com/grid.png",
              width: 600,
              height: 900,
              mimeType: "image/png",
              rankingScore: 91,
              rankingReasons: ["preferred width", "static image"],
              authorName: "artist",
              likes: 42,
              animated: false,
              nsfw: false
            }
          ],
          hero: [],
          logo: [],
          icon: []
        },
        selectedCandidates: [
          {
            id: "grid-1",
            appId: 570,
            kind: "grid",
            remoteUrl: "https://example.com/grid.png",
            width: 600,
            height: 900,
            mimeType: "image/png",
            rankingScore: 91,
            rankingReasons: ["preferred width", "static image"],
            authorName: "artist",
            likes: 42,
            animated: false,
            nsfw: false
          }
        ],
        reviewSummary: { title: "review", lines: ["ok"] }
      }
    ],
    summary: { title: "workflow", lines: ["done"] }
  })),
  runSteamArtworkWorkflowFromDefaultInstallation: vi.fn(async () => ({
    scanResult: {
      libraryFoldersPath: "/Steam/steamapps/libraryfolders.vdf",
      libraries: [],
      games: [],
      summary: { title: "scan", lines: [] }
    },
    processedGames: [{ appId: 570, title: "Dota 2", libraryPath: "/Steam" }],
    gameResults: [
      {
        game: { appId: 570, title: "Dota 2", libraryPath: "/Steam" },
        metadataFailures: [],
        rankedCandidates: { grid: [], hero: [], logo: [], icon: [] },
        selectedCandidates: [
          {
            id: "grid-1",
            appId: 570,
            kind: "grid",
            remoteUrl: "https://example.com/grid.png",
            width: 600,
            height: 900,
            mimeType: "image/png",
            rankingScore: 91,
            rankingReasons: ["preferred width"],
            animated: false,
            nsfw: false
          }
        ],
        reviewSummary: { title: "review", lines: ["ok"] }
      }
    ],
    summary: { title: "workflow", lines: ["done"] }
  }))
}));

vi.mock("../../cli/writeWorkflowJsonOutput", () => ({
  writeWorkflowJsonOutput: vi.fn(async (outputPath: string) => outputPath)
}));

vi.mock("../settingsStore", () => ({
  createGameLibrarySettingsStore: vi.fn(() => ({
    readApiKey
  }))
}));

const { registerGameLibraryWorkflowHandlers, runGameLibraryWorkflowRequest } = await import("../workflowHandlers");
const { ipcMain } = await import("electron");

describe("registerGameLibraryWorkflowHandlers", () => {
  it("registers the workflow IPC handler once", () => {
    registerGameLibraryWorkflowHandlers();
    registerGameLibraryWorkflowHandlers();

    expect(ipcMain.handle).toHaveBeenCalledTimes(1);
  });
});

describe("runGameLibraryWorkflowRequest", () => {
  it("normalizes a request and returns summary data", async () => {
    const result = await runGameLibraryWorkflowRequest({
      libraryFoldersPath: "/Steam/steamapps/libraryfolders.vdf",
      steamUserDataRoot: "/Steam/userdata",
      steamUserId: "123",
      backupRootPath: "/tmp/backups",
      stagingRootPath: "/tmp/staging",
      selectedKinds: ["grid", "hero"],
      gameAppIds: [570, 570]
    });

    expect(result.summary.title).toBe("workflow");
    expect(result.processedGameCount).toBe(1);
    expect(result.gameReviews).toHaveLength(1);
    expect(result.gameResults[0]?.replacementCount).toBe(1);
    expect(result.gameResults[0]?.metadataFailures).toEqual(["hero: rate limited"]);
    expect(result.gameResults[0]?.selectedCandidates[0]?.kind).toBe("grid");
    expect(result.gameResults[0]?.candidateOptionsByKind.grid).toHaveLength(1);
    expect(result.gameResults[0]?.selectedCandidateIdsByKind.grid).toBe("grid-1");
  });

  it("rejects apply requests without confirmation", async () => {
    const request: GameLibraryWorkflowRequest = {
      steamUserDataRoot: "/Steam/userdata",
      steamUserId: "123",
      backupRootPath: "/tmp/backups",
      stagingRootPath: "/tmp/staging",
      apply: true,
      confirmApply: false
    };

    await expect(runGameLibraryWorkflowRequest(request)).rejects.toThrow(/explicit confirmation/);
  });

  it("falls back to the saved desktop API key when the environment variable is absent", async () => {
    const { readSteamGridDbApiKeyFromEnv } = await import("../../core/metadata/fetchSteamGridDbCandidates");
    vi.mocked(readSteamGridDbApiKeyFromEnv).mockReturnValueOnce(null);

    const result = await runGameLibraryWorkflowRequest({
      steamUserDataRoot: "/Steam/userdata",
      steamUserId: "123",
      backupRootPath: "/tmp/backups",
      stagingRootPath: "/tmp/staging"
    });

    expect(readApiKey).toHaveBeenCalledTimes(1);
    expect(result.summary.title).toBe("workflow");
  });
});