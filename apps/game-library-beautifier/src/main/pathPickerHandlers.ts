import {
  BrowserWindow,
  dialog,
  ipcMain,
  type BaseWindow,
  type OpenDialogOptions,
  type SaveDialogOptions
} from "electron";

import {
  gameLibraryPickPathChannel,
  type GameLibraryPickPathRequest,
  type GameLibraryPickPathResponse
} from "../shell/pathPickerBridge";

let pathPickerHandlersRegistered = false;

export function registerGameLibraryPathPickerHandlers(): void {
  if (pathPickerHandlersRegistered) {
    return;
  }

  ipcMain.handle(gameLibraryPickPathChannel, async (event, request: GameLibraryPickPathRequest) => {
    return showGameLibraryPathPicker(BrowserWindow.fromWebContents(event.sender) ?? undefined, request);
  });

  pathPickerHandlersRegistered = true;
}

export async function showGameLibraryPathPicker(
  ownerWindow: BaseWindow | undefined,
  request: GameLibraryPickPathRequest
): Promise<GameLibraryPickPathResponse> {
  if (request.kind === "directory") {
    const options: OpenDialogOptions = {
      title: request.title?.trim() || "Select directory",
      properties: ["openDirectory", "createDirectory"]
    };
    assignDefaultPath(options, request.defaultPath);
    const result = ownerWindow
      ? await dialog.showOpenDialog(ownerWindow, options)
      : await dialog.showOpenDialog(options);

    return buildPathPickerResponse(result.canceled, result.filePaths[0]);
  }

  if (request.kind === "file") {
    const options: OpenDialogOptions = {
      title: request.title?.trim() || "Select file",
      properties: ["openFile"],
      filters: [{ name: "Steam VDF", extensions: ["vdf"] }, { name: "All files", extensions: ["*"] }]
    };
    assignDefaultPath(options, request.defaultPath);
    const result = ownerWindow
      ? await dialog.showOpenDialog(ownerWindow, options)
      : await dialog.showOpenDialog(options);

    return buildPathPickerResponse(result.canceled, result.filePaths[0]);
  }

  const options: SaveDialogOptions = {
    title: request.title?.trim() || "Choose JSON export path",
    filters: [{ name: "JSON", extensions: ["json"] }]
  };
  assignDefaultPath(options, request.defaultPath);
  const result = ownerWindow
    ? await dialog.showSaveDialog(ownerWindow, options)
    : await dialog.showSaveDialog(options);

  return buildPathPickerResponse(result.canceled, result.filePath);
}

function buildPathPickerResponse(canceled: boolean, selectedPath: string | undefined): GameLibraryPickPathResponse {
  if (canceled || !selectedPath) {
    return { canceled: true };
  }

  return {
    canceled: false,
    path: selectedPath
  };
}

function assignDefaultPath(
  options: OpenDialogOptions | SaveDialogOptions,
  candidatePath: string | undefined
): void {
  const defaultPath = candidatePath?.trim();
  if (defaultPath) {
    options.defaultPath = defaultPath;
  }
}