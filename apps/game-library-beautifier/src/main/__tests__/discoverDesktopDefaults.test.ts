import path from "node:path";

import { describe, expect, it } from "vitest";

import { discoverGameLibraryDesktopDefaults } from "../discoverDesktopDefaults";

describe("discoverGameLibraryDesktopDefaults", () => {
  it("returns app-data defaults even when no Steam install is found", async () => {
    const result = await discoverGameLibraryDesktopDefaults({
      homeDirectory: "/Users/jon",
      platform: "darwin",
      appDataPath: "/tmp/top10-app",
      pathExists: async () => false,
      listDirectoryNames: async () => []
    });

    expect(result.suggestedSettings.backupRootPath).toBe("/tmp/top10-app/backups");
    expect(result.suggestedSettings.stagingRootPath).toBe("/tmp/top10-app/staging");
    expect(result.suggestedSettings.jsonOutputPath).toBe("/tmp/top10-app/workflow-output.json");
    expect(result.suggestedSettings.selectedKinds).toEqual(["grid", "hero"]);
    expect(result.suggestedSettings.libraryFoldersPath).toBeUndefined();
    expect(result.discoveredSteamUserIds).toEqual([]);
  });

  it("discovers Steam defaults and selects the only Steam user id when unambiguous", async () => {
    const libraryFoldersPath = path.join(
      "/Users/jon",
      "Library",
      "Application Support",
      "Steam",
      "steamapps",
      "libraryfolders.vdf"
    );
    const steamUserDataRoot = path.join(
      "/Users/jon",
      "Library",
      "Application Support",
      "Steam",
      "userdata"
    );

    const result = await discoverGameLibraryDesktopDefaults({
      homeDirectory: "/Users/jon",
      platform: "darwin",
      appDataPath: "/tmp/top10-app",
      pathExists: async (targetPath) => {
        return targetPath === libraryFoldersPath || targetPath === steamUserDataRoot;
      },
      listDirectoryNames: async () => ["123456", "config"]
    });

    expect(result.suggestedSettings.libraryFoldersPath).toBe(libraryFoldersPath);
    expect(result.suggestedSettings.steamUserDataRoot).toBe(steamUserDataRoot);
    expect(result.suggestedSettings.steamUserId).toBe("123456");
    expect(result.discoveredSteamUserIds).toEqual(["123456"]);
  });

  it("reports multiple discovered Steam user ids without auto-selecting one", async () => {
    const result = await discoverGameLibraryDesktopDefaults({
      homeDirectory: "/Users/jon",
      platform: "darwin",
      appDataPath: "/tmp/top10-app",
      pathExists: async () => true,
      listDirectoryNames: async () => ["222", "111", "abc"]
    });

    expect(result.discoveredSteamUserIds).toEqual(["111", "222"]);
    expect(result.suggestedSettings.steamUserId).toBeUndefined();
  });
});