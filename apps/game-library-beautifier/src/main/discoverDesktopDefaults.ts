import { access, readdir } from "node:fs/promises";
import path from "node:path";

import { buildDefaultLibraryFoldersPath } from "../core/steam/discoverSteamLibraries";
import type { GameLibraryDesktopDiscoveryResult } from "../shell/discoveryBridge";

export interface DiscoverGameLibraryDesktopDefaultsOptions {
  homeDirectory: string;
  platform: NodeJS.Platform;
  appDataPath: string;
  pathExists?: (targetPath: string) => Promise<boolean>;
  listDirectoryNames?: (targetPath: string) => Promise<string[]>;
}

export async function discoverGameLibraryDesktopDefaults(
  options: DiscoverGameLibraryDesktopDefaultsOptions
): Promise<GameLibraryDesktopDiscoveryResult> {
  const pathExists = options.pathExists ?? defaultPathExists;
  const listDirectoryNames = options.listDirectoryNames ?? defaultListDirectoryNames;
  const suggestedSettings: GameLibraryDesktopDiscoveryResult["suggestedSettings"] = {
    backupRootPath: path.join(options.appDataPath, "backups"),
    stagingRootPath: path.join(options.appDataPath, "staging"),
    jsonOutputPath: path.join(options.appDataPath, "workflow-output.json"),
    selectedKinds: ["grid", "hero"]
  };

  const libraryFoldersPath = buildDefaultLibraryFoldersPath(options.homeDirectory, options.platform);
  if (!libraryFoldersPath || !(await pathExists(libraryFoldersPath))) {
    return {
      suggestedSettings,
      discoveredSteamUserIds: []
    };
  }

  suggestedSettings.libraryFoldersPath = libraryFoldersPath;

  const steamRootPath = path.dirname(path.dirname(libraryFoldersPath));
  const steamUserDataRoot = path.join(steamRootPath, "userdata");
  if (!(await pathExists(steamUserDataRoot))) {
    return {
      suggestedSettings,
      discoveredSteamUserIds: []
    };
  }

  suggestedSettings.steamUserDataRoot = steamUserDataRoot;

  const discoveredSteamUserIds = (await listDirectoryNames(steamUserDataRoot))
    .filter((entry) => /^\d+$/.test(entry))
    .sort((left, right) => left.localeCompare(right));

  if (discoveredSteamUserIds.length === 1) {
    const discoveredSteamUserId = discoveredSteamUserIds[0];
    if (discoveredSteamUserId) {
      suggestedSettings.steamUserId = discoveredSteamUserId;
    }
  }

  return {
    suggestedSettings,
    discoveredSteamUserIds
  };
}

async function defaultPathExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function defaultListDirectoryNames(targetPath: string): Promise<string[]> {
  const entries = await readdir(targetPath, { withFileTypes: true });
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
}