import type { GameLibraryDesktopSettings } from "./settingsBridge";

export const gameLibraryDiscoverDefaultsChannel = "game-library:discover-defaults";

export interface GameLibraryDesktopDiscoveryResult {
  suggestedSettings: GameLibraryDesktopSettings;
  discoveredSteamUserIds: string[];
}