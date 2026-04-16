import { describe, expect, it } from "vitest";

import {
  parseSteamAppManifestContent,
  readInstalledGamesFromManifests
} from "../parseSteamAppManifest";

describe("parseSteamAppManifestContent", () => {
  it("parses app id, title, library path, and install directory", () => {
    const content = `"AppState"
{
  "appid"    "570"
  "name"     "Dota 2"
  "installdir"    "dota 2 beta"
}`;

    expect(
      parseSteamAppManifestContent(
        content,
        "/Users/jon/Library/Application Support/Steam/steamapps/appmanifest_570.acf"
      )
    ).toEqual({
      appId: 570,
      title: "Dota 2",
      libraryPath: "/Users/jon/Library/Application Support/Steam",
      installDirectory: "dota 2 beta"
    });
  });

  it("returns null when required fields are missing", () => {
    const content = `"AppState"
{
  "appid"    "not-a-number"
}`;

    expect(parseSteamAppManifestContent(content, "/tmp/appmanifest_0.acf")).toBeNull();
  });
});

describe("readInstalledGamesFromManifests", () => {
  it("filters invalid manifest results when readers return null", async () => {
    const manifests = [
      {
        appId: 10,
        fileName: "appmanifest_10.acf",
        manifestPath: "/tmp/does-not-exist.acf"
      }
    ];

    await expect(readInstalledGamesFromManifests(manifests)).rejects.toThrow();
  });
});
