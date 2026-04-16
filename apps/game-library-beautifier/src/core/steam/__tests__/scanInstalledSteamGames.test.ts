import { describe, expect, it, vi } from "vitest";

import * as discovery from "../discoverSteamLibraries";
import * as installedGames from "../discoverInstalledSteamGames";
import { scanSteamInstallationFromLibraryFolders } from "../scanInstalledSteamGames";

describe("scanSteamInstallationFromLibraryFolders", () => {
  it("combines library discovery, installed game parsing, and summary generation", async () => {
    const libraries = [
      {
        rootPath: "/Steam",
        manifestFileNames: ["appmanifest_570.acf"]
      }
    ];

    const games = [
      {
        appId: 570,
        title: "Dota 2",
        libraryPath: "/Steam",
        installDirectory: "dota 2 beta"
      }
    ];

    const discoverLibrariesSpy = vi
      .spyOn(discovery, "discoverSteamLibrariesFromLibraryFolders")
      .mockResolvedValue(libraries);
    const discoverGamesSpy = vi
      .spyOn(installedGames, "discoverInstalledSteamGames")
      .mockResolvedValue(games);

    const result = await scanSteamInstallationFromLibraryFolders("/Steam/steamapps/libraryfolders.vdf");

    expect(discoverLibrariesSpy).toHaveBeenCalledWith("/Steam/steamapps/libraryfolders.vdf");
    expect(discoverGamesSpy).toHaveBeenCalledWith(libraries);
    expect(result.summary.title).toBe("Steam library scan summary");
    expect(result.games).toEqual(games);

    discoverLibrariesSpy.mockRestore();
    discoverGamesSpy.mockRestore();
  });
});
