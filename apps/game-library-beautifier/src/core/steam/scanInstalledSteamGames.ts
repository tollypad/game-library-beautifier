import { access } from "node:fs/promises";
import os from "node:os";

import type { ExportableSummary } from "@top10/shared-types";
import type { SteamInstalledGame, SteamLibraryLocation } from "../types";
import { buildDefaultLibraryFoldersPath, discoverSteamLibrariesFromLibraryFolders } from "./discoverSteamLibraries";
import { buildSteamDiscoverySummary } from "./buildSteamDiscoverySummary";
import { discoverInstalledSteamGames } from "./discoverInstalledSteamGames";

export interface SteamScanResult {
  libraryFoldersPath: string;
  libraries: SteamLibraryLocation[];
  games: SteamInstalledGame[];
  summary: ExportableSummary;
}

async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

export async function scanSteamInstallationFromLibraryFolders(
  libraryFoldersPath: string
): Promise<SteamScanResult> {
  const libraries = await discoverSteamLibrariesFromLibraryFolders(libraryFoldersPath);
  const games = await discoverInstalledSteamGames(libraries);

  return {
    libraryFoldersPath,
    libraries,
    games,
    summary: buildSteamDiscoverySummary(libraries, games)
  };
}

export async function scanDefaultSteamInstallation(options?: {
  homeDirectory?: string;
  platform?: NodeJS.Platform;
}): Promise<SteamScanResult | null> {
  const homeDirectory = options?.homeDirectory ?? os.homedir();
  const platform = options?.platform ?? process.platform;
  const libraryFoldersPath = buildDefaultLibraryFoldersPath(homeDirectory, platform);

  if (!libraryFoldersPath) {
    return null;
  }

  if (!(await pathExists(libraryFoldersPath))) {
    return null;
  }

  return scanSteamInstallationFromLibraryFolders(libraryFoldersPath);
}
