import type { ExportableSummary } from "@top10/shared-types";
import type { SteamInstalledGame, SteamLibraryLocation } from "../types";

export function buildSteamDiscoverySummary(
  libraries: SteamLibraryLocation[],
  games: SteamInstalledGame[]
): ExportableSummary {
  return {
    title: "Steam library scan summary",
    lines: [
      `Libraries discovered: ${libraries.length}`,
      `Installed games discovered: ${games.length}`,
      ...games.slice(0, 5).map((game) => `${game.title} (${game.appId})`)
    ]
  };
}
