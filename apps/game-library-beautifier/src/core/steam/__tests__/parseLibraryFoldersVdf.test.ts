import { describe, expect, it } from "vitest";

import { parseSteamLibraryFolderPaths } from "../parseLibraryFoldersVdf";

describe("parseSteamLibraryFolderPaths", () => {
  it("extracts numbered library paths from VDF content", () => {
    const vdf = `"libraryfolders"
{
  "0"
  {
    "path"    "/Users/jon/Library/Application Support/Steam"
  }
  "1"
  {
    "path"    "/Volumes/Games/SteamLibrary"
  }
}`;

    expect(parseSteamLibraryFolderPaths(vdf)).toEqual([
      "/Users/jon/Library/Application Support/Steam",
      "/Volumes/Games/SteamLibrary"
    ]);
  });

  it("normalizes escaped Windows-style separators and removes duplicates", () => {
    const vdf = `"libraryfolders"
{
  "0"
  {
    "path"    "D:\\\\SteamLibrary"
  }
  "1"
  {
    "path"    "D:\\\\SteamLibrary"
  }
}`;

    expect(parseSteamLibraryFolderPaths(vdf)).toEqual(["D:\\SteamLibrary"]);
  });
});
