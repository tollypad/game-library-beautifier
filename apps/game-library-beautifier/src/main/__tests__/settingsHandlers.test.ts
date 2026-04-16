import { beforeEach, describe, expect, it, vi } from "vitest";

const loadState = vi.fn(async () => ({ settings: {}, hasApiKey: false }));
const save = vi.fn(async () => ({ settings: { steamUserId: "123" }, hasApiKey: true }));
const createGameLibrarySettingsStore = vi.fn(() => ({ loadState, save }));

vi.mock("electron", () => ({
  ipcMain: {
    handle: vi.fn()
  }
}));

vi.mock("../settingsStore", () => ({
  createGameLibrarySettingsStore
}));

const { registerGameLibrarySettingsHandlers } = await import("../settingsHandlers");
const { ipcMain } = await import("electron");

describe("registerGameLibrarySettingsHandlers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers the settings handlers once", () => {
    registerGameLibrarySettingsHandlers();
    registerGameLibrarySettingsHandlers();

    expect(ipcMain.handle).toHaveBeenCalledTimes(2);
  });
});