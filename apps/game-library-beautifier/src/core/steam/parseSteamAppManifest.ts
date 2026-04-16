import { readFile } from "node:fs/promises";
import path from "node:path";

import type { SteamAppManifestRef, SteamInstalledGame } from "../types";

const quotedValue = '"([^"]*)"';

function buildAcfValuePattern(key: string): RegExp {
  return new RegExp(`"${key}"\\s+${quotedValue}`);
}

function extractAcfValue(content: string, key: string): string | null {
  const match = buildAcfValuePattern(key).exec(content);
  return match?.[1] ?? null;
}

export function parseSteamAppManifestContent(
  content: string,
  manifestPath: string
): SteamInstalledGame | null {
  const appIdValue = extractAcfValue(content, "appid");
  const title = extractAcfValue(content, "name");

  if (!appIdValue || !title) {
    return null;
  }

  const appId = Number.parseInt(appIdValue, 10);
  if (!Number.isInteger(appId)) {
    return null;
  }

  const libraryPath = path.dirname(path.dirname(manifestPath));

  const game: SteamInstalledGame = {
    appId,
    title,
    libraryPath
  };

  const installDirectory = extractAcfValue(content, "installdir");
  if (installDirectory) {
    game.installDirectory = installDirectory;
  }

  return game;
}

export async function readSteamAppManifest(
  manifest: SteamAppManifestRef
): Promise<SteamInstalledGame | null> {
  const content = await readFile(manifest.manifestPath, "utf8");
  return parseSteamAppManifestContent(content, manifest.manifestPath);
}

export async function readInstalledGamesFromManifests(
  manifests: SteamAppManifestRef[]
): Promise<SteamInstalledGame[]> {
  const games = await Promise.all(manifests.map((manifest) => readSteamAppManifest(manifest)));
  return games.filter((game): game is SteamInstalledGame => game !== null);
}
