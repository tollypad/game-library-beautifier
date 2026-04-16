import { beforeEach, describe, expect, it, vi } from "vitest";

const ipcHandle = vi.fn();

vi.mock("electron", () => ({
  app: {
    getPath: vi.fn(() => "/tmp/top10-app")
  },
  ipcMain: {
    handle: ipcHandle
  }
}));

vi.mock("os", () => ({
  default: {
    homedir: vi.fn(() => "/Users/jon")
  }
}));

vi.mock("../discoverDesktopDefaults", () => ({
  discoverGameLibraryDesktopDefaults: vi.fn(async () => ({
    suggestedSettings: {},
    discoveredSteamUserIds: []
  }))
}));

const { registerGameLibraryDiscoveryHandlers } = await import("../discoveryHandlers");

describe("registerGameLibraryDiscoveryHandlers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers the discovery handler once", () => {
    registerGameLibraryDiscoveryHandlers();
    registerGameLibraryDiscoveryHandlers();

    expect(ipcHandle).toHaveBeenCalledTimes(1);
  });
});