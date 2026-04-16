import { contextBridge, ipcRenderer } from "electron";

import { gameLibraryLandingSections } from "../renderer/index";
import {
  gameLibraryDiscoverDefaultsChannel,
  type GameLibraryDesktopDiscoveryResult
} from "../shell/discoveryBridge";
import {
  gameLibraryPickPathChannel,
  type GameLibraryPickPathRequest,
  type GameLibraryPickPathResponse
} from "../shell/pathPickerBridge";
import {
  gameLibraryLoadSettingsChannel,
  gameLibrarySaveSettingsChannel,
  type GameLibraryDesktopSettingsState,
  type SaveGameLibraryDesktopSettingsRequest
} from "../shell/settingsBridge";
import {
  gameLibraryWorkflowChannel,
  type GameLibraryWorkflowRequest,
  type GameLibraryWorkflowResponse
} from "../shell/workflowBridge";

export interface GameLibraryPreloadBridge {
  appName: string;
  version: string;
  landingSections: readonly string[];
  runtime: "electron-shell";
  discoverDefaults(): Promise<GameLibraryDesktopDiscoveryResult>;
  pickPath(request: GameLibraryPickPathRequest): Promise<GameLibraryPickPathResponse>;
  loadSettings(): Promise<GameLibraryDesktopSettingsState>;
  saveSettings(request: SaveGameLibraryDesktopSettingsRequest): Promise<GameLibraryDesktopSettingsState>;
  runWorkflow(request: GameLibraryWorkflowRequest): Promise<GameLibraryWorkflowResponse>;
}

export const preloadBridge: GameLibraryPreloadBridge = {
  appName: "Game Library Beautifier",
  version: "0.1.0",
  landingSections: gameLibraryLandingSections,
  runtime: "electron-shell",
  discoverDefaults() {
    return ipcRenderer.invoke(gameLibraryDiscoverDefaultsChannel) as Promise<GameLibraryDesktopDiscoveryResult>;
  },
  pickPath(request) {
    return ipcRenderer.invoke(gameLibraryPickPathChannel, request) as Promise<GameLibraryPickPathResponse>;
  },
  loadSettings() {
    return ipcRenderer.invoke(gameLibraryLoadSettingsChannel) as Promise<GameLibraryDesktopSettingsState>;
  },
  saveSettings(request) {
    return ipcRenderer.invoke(
      gameLibrarySaveSettingsChannel,
      request
    ) as Promise<GameLibraryDesktopSettingsState>;
  },
  runWorkflow(request) {
    return ipcRenderer.invoke(gameLibraryWorkflowChannel, request) as Promise<GameLibraryWorkflowResponse>;
  }
};

contextBridge.exposeInMainWorld("top10GameLibrary", preloadBridge);
