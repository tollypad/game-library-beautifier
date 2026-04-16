import { app, BrowserWindow } from "electron";

import {
  buildGameLibraryShellUrl,
  buildGameLibraryWindowOptions
} from "./index";
import { registerGameLibraryDiscoveryHandlers } from "./discoveryHandlers";
import { registerGameLibraryPathPickerHandlers } from "./pathPickerHandlers";
import { registerGameLibrarySettingsHandlers } from "./settingsHandlers";
import { registerGameLibraryWorkflowHandlers } from "./workflowHandlers";

function createGameLibraryWindow(): BrowserWindow {
  const window = new BrowserWindow(buildGameLibraryWindowOptions());

  window.once("ready-to-show", () => {
    window.show();
  });

  void window.loadURL(buildGameLibraryShellUrl());
  return window;
}

async function main(): Promise<void> {
  await app.whenReady();
  registerGameLibraryDiscoveryHandlers();
  registerGameLibraryPathPickerHandlers();
  registerGameLibrarySettingsHandlers();
  registerGameLibraryWorkflowHandlers();
  createGameLibraryWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createGameLibraryWindow();
    }
  });
}

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

void main();