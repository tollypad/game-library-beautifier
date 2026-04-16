import { ipcMain } from "electron";

import {
  gameLibraryLoadSettingsChannel,
  gameLibrarySaveSettingsChannel,
  type SaveGameLibraryDesktopSettingsRequest
} from "../shell/settingsBridge";
import { createGameLibrarySettingsStore } from "./settingsStore";

let settingsHandlersRegistered = false;

export function registerGameLibrarySettingsHandlers(): void {
  if (settingsHandlersRegistered) {
    return;
  }

  ipcMain.handle(gameLibraryLoadSettingsChannel, async () => {
    return createGameLibrarySettingsStore().loadState();
  });

  ipcMain.handle(
    gameLibrarySaveSettingsChannel,
    async (_event, request: SaveGameLibraryDesktopSettingsRequest) => {
      return createGameLibrarySettingsStore().save(request);
    }
  );

  settingsHandlersRegistered = true;
}