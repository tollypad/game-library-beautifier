import type { ArtworkKind } from "../core/types";

export const gameLibraryLoadSettingsChannel = "game-library:load-settings";
export const gameLibrarySaveSettingsChannel = "game-library:save-settings";

export interface GameLibraryDesktopSettings {
  steamUserDataRoot?: string;
  steamUserId?: string;
  backupRootPath?: string;
  stagingRootPath?: string;
  libraryFoldersPath?: string;
  jsonOutputPath?: string;
  selectedKinds?: ArtworkKind[];
  gameAppIds?: number[];
}

export interface GameLibraryDesktopSettingsState {
  settings: GameLibraryDesktopSettings;
  hasApiKey: boolean;
}

export interface SaveGameLibraryDesktopSettingsRequest extends GameLibraryDesktopSettings {
  steamGridDbApiKey?: string;
  clearApiKey?: boolean;
}