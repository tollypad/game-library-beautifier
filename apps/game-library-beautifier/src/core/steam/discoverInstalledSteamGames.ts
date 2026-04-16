import { collectSteamAppManifestRefs } from "./scanSteamLibraries";
import { readInstalledGamesFromManifests } from "./parseSteamAppManifest";
import type { SteamLibraryLocation, SteamInstalledGame } from "../types";

export async function discoverInstalledSteamGames(
  libraries: SteamLibraryLocation[]
): Promise<SteamInstalledGame[]> {
  const manifests = collectSteamAppManifestRefs(libraries);
  const games = await readInstalledGamesFromManifests(manifests);

  return games.sort((left, right) => left.title.localeCompare(right.title));
}
