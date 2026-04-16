import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

import type { SteamLibraryLocation } from "../types";
import { dedupeSteamLibraries } from "./scanSteamLibraries";
import { parseSteamLibraryFolderPaths } from "./parseLibraryFoldersVdf";

export async function readLibraryFoldersFile(libraryFoldersPath: string): Promise<string> {
  return readFile(libraryFoldersPath, "utf8");
}

export async function listSteamManifestFileNames(rootPath: string): Promise<string[]> {
  const steamAppsPath = path.join(rootPath, "steamapps");
  const entries = await readdir(steamAppsPath, { withFileTypes: true });

  return entries
    .filter((entry) => entry.isFile() && entry.name.startsWith("appmanifest_") && entry.name.endsWith(".acf"))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right));
}

export async function discoverSteamLibrariesFromLibraryFolders(
  libraryFoldersPath: string
): Promise<SteamLibraryLocation[]> {
  const libraryFoldersContent = await readLibraryFoldersFile(libraryFoldersPath);
  const defaultRootPath = path.dirname(path.dirname(libraryFoldersPath));
  const parsedRootPaths = parseSteamLibraryFolderPaths(libraryFoldersContent);
  const uniqueRoots = dedupeSteamLibraries([
    { rootPath: defaultRootPath, manifestFileNames: [] },
    ...parsedRootPaths.map((rootPath) => ({ rootPath, manifestFileNames: [] }))
  ]);

  const libraries = await Promise.all(
    uniqueRoots.map(async (library) => ({
      rootPath: library.rootPath,
      manifestFileNames: await listSteamManifestFileNames(library.rootPath)
    }))
  );

  return libraries;
}

export function buildDefaultLibraryFoldersPath(homeDirectory: string, platform: NodeJS.Platform): string | null {
  if (platform === "darwin") {
    return path.join(homeDirectory, "Library", "Application Support", "Steam", "steamapps", "libraryfolders.vdf");
  }

  if (platform === "linux") {
    return path.join(homeDirectory, ".local", "share", "Steam", "steamapps", "libraryfolders.vdf");
  }

  if (platform === "win32") {
    return path.join("C:\\", "Program Files (x86)", "Steam", "steamapps", "libraryfolders.vdf");
  }

  return null;
}
