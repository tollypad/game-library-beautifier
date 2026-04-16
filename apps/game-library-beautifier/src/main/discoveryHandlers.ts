import os from "node:os";

import { app, ipcMain } from "electron";

import { gameLibraryDiscoverDefaultsChannel } from "../shell/discoveryBridge";
import { discoverGameLibraryDesktopDefaults } from "./discoverDesktopDefaults";

let discoveryHandlersRegistered = false;

export function registerGameLibraryDiscoveryHandlers(): void {
  if (discoveryHandlersRegistered) {
    return;
  }

  ipcMain.handle(gameLibraryDiscoverDefaultsChannel, async () => {
    return discoverGameLibraryDesktopDefaults({
      homeDirectory: os.homedir(),
      platform: process.platform,
      appDataPath: app.getPath("userData")
    });
  });

  discoveryHandlersRegistered = true;
}