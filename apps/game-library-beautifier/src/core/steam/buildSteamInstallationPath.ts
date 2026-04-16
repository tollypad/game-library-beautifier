import path from "node:path";

import type { SteamInstalledGame } from "../types";

export function buildSteamInstallationPath(game: SteamInstalledGame): string | null {
  if (!game.installDirectory) {
    return null;
  }

  return path.join(game.libraryPath, "steamapps", "common", game.installDirectory);
}
