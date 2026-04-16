import { describe, expect, it } from "vitest";

import { MemoryStorageAdapter } from "@top10/shared-storage";

import { GameLibrarySettingsStore } from "../settingsStore";

describe("GameLibrarySettingsStore", () => {
  it("saves sanitized settings and hides the stored API key from renderer state", async () => {
    const store = new GameLibrarySettingsStore(new MemoryStorageAdapter(), "settings");

    const state = await store.save({
      steamUserDataRoot: "  /Steam/userdata  ",
      steamUserId: "12345",
      backupRootPath: "/tmp/backups",
      stagingRootPath: "/tmp/staging",
      selectedKinds: ["grid", "grid", "hero"],
      gameAppIds: [570, 570, 730],
      steamGridDbApiKey: "  secret-token  "
    });

    expect(state.settings.steamUserDataRoot).toBe("/Steam/userdata");
    expect(state.settings.selectedKinds).toEqual(["grid", "hero"]);
    expect(state.settings.gameAppIds).toEqual([570, 730]);
    expect(state.hasApiKey).toBe(true);
    expect(await store.readApiKey()).toBe("secret-token");
  });

  it("preserves an existing API key unless an explicit clear is requested", async () => {
    const store = new GameLibrarySettingsStore(new MemoryStorageAdapter(), "settings");

    await store.save({ steamGridDbApiKey: "saved-token" });
    await store.save({ steamUserId: "123" });
    expect(await store.readApiKey()).toBe("saved-token");

    const cleared = await store.save({ clearApiKey: true });
    expect(cleared.hasApiKey).toBe(false);
    expect(await store.readApiKey()).toBeNull();
  });

  it("rejects invalid saved Steam user ids", async () => {
    const store = new GameLibrarySettingsStore(new MemoryStorageAdapter(), "settings");

    await expect(store.save({ steamUserId: "12abc" })).rejects.toThrow(/digits only/);
  });
});