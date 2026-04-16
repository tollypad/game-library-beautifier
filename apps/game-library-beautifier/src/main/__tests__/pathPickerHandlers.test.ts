import { beforeEach, describe, expect, it, vi } from "vitest";

const showOpenDialog = vi.fn();
const showSaveDialog = vi.fn();

vi.mock("electron", () => ({
  BrowserWindow: {
    fromWebContents: vi.fn(() => undefined)
  },
  dialog: {
    showOpenDialog,
    showSaveDialog
  },
  ipcMain: {
    handle: vi.fn()
  }
}));

const {
  registerGameLibraryPathPickerHandlers,
  showGameLibraryPathPicker
} = await import("../pathPickerHandlers");
const { ipcMain } = await import("electron");

describe("registerGameLibraryPathPickerHandlers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers the picker IPC handler once", () => {
    registerGameLibraryPathPickerHandlers();
    registerGameLibraryPathPickerHandlers();

    expect(ipcMain.handle).toHaveBeenCalledTimes(1);
  });
});

describe("showGameLibraryPathPicker", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns a selected directory path", async () => {
    showOpenDialog.mockResolvedValueOnce({
      canceled: false,
      filePaths: ["/tmp/staging"]
    });

    await expect(
      showGameLibraryPathPicker(undefined, { kind: "directory", title: "Pick staging" })
    ).resolves.toEqual({ canceled: false, path: "/tmp/staging" });
  });

  it("returns a selected save path for JSON exports", async () => {
    showSaveDialog.mockResolvedValueOnce({
      canceled: false,
      filePath: "/tmp/output.json"
    });

    await expect(
      showGameLibraryPathPicker(undefined, { kind: "save-json" })
    ).resolves.toEqual({ canceled: false, path: "/tmp/output.json" });
  });
});