import { fileURLToPath } from "node:url";

import { buildWindowTitle } from "@top10/shared-shell";

import { buildGameLibraryShellDocument } from "../renderer/index";

export const gameLibraryWindowTitle = buildWindowTitle({
  appName: "Game Library Beautifier",
  section: "Library"
});

export const gameLibraryWindowSize = {
  width: 1240,
  height: 860
} as const;

export function buildGameLibraryPreloadPathForModuleUrl(moduleUrl: string): string {
  const currentModulePath = fileURLToPath(moduleUrl);
  const preloadExtension = currentModulePath.endsWith(".ts") ? "ts" : "js";
  return fileURLToPath(new URL(`../preload/index.${preloadExtension}`, moduleUrl));
}

export function buildGameLibraryPreloadPath(): string {
  return buildGameLibraryPreloadPathForModuleUrl(import.meta.url);
}

export function buildGameLibraryShellHtml(): string {
  return buildGameLibraryShellDocument({
    title: gameLibraryWindowTitle
  });
}

export function buildGameLibraryShellUrl(): string {
  return `data:text/html;charset=utf-8,${encodeURIComponent(buildGameLibraryShellHtml())}`;
}

export function buildGameLibraryWindowOptions() {
  return {
    width: gameLibraryWindowSize.width,
    height: gameLibraryWindowSize.height,
    minWidth: 1080,
    minHeight: 720,
    title: gameLibraryWindowTitle,
    autoHideMenuBar: true,
    backgroundColor: "#09111b",
    show: false,
    webPreferences: {
      preload: buildGameLibraryPreloadPath(),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  };
}
