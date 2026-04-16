import vm from "node:vm";

import { describe, expect, it } from "vitest";

import {
  buildGameLibraryPreloadPathForModuleUrl,
  buildGameLibraryPreloadPath,
  buildGameLibraryShellHtml,
  buildGameLibraryShellUrl,
  buildGameLibraryWindowOptions,
  gameLibraryWindowTitle
} from "../index";

describe("gameLibrary shell helpers", () => {
  it("builds an HTML shell document with the window title", () => {
    const html = buildGameLibraryShellHtml();

    expect(html).toContain(gameLibraryWindowTitle);
    expect(html).toContain("Desktop Shell Preview");
    expect(html).toContain("scan libraries");
    expect(html).toContain("Run Dry Run");
    expect(html).toContain("Apply Selected Artwork");
    expect(html).toContain("steam-userdata-root");
    expect(html).toContain("Save Settings");
    expect(html).toContain("steamgriddb-api-key");
    expect(html).toContain("browse-library-folders");
    expect(html).toContain("browse-json-output");
    expect(html).toContain("workflow-review-list");
    expect(html).toContain("Workflow summary");
    expect(html).toContain("workflow-hint");
  });

  it("builds a data URL for the shell document", () => {
    expect(buildGameLibraryShellUrl()).toMatch(/^data:text\/html;charset=utf-8,/);
  });

  it("builds a preload path that points at the TypeScript preload file", () => {
    expect(buildGameLibraryPreloadPath()).toContain("/src/preload/index.ts");
  });

  it("builds a preload path that points at the JavaScript preload file for packaged output", () => {
    const packagedModuleUrl = "file:///Users/example/top10/apps/game-library-beautifier/dist/main/index.js";

    expect(buildGameLibraryPreloadPathForModuleUrl(packagedModuleUrl)).toContain(
      "/dist/preload/index.js"
    );
  });

  it("builds sandboxed Electron window options", () => {
    const windowOptions = buildGameLibraryWindowOptions();

    expect(windowOptions.width).toBe(1240);
    expect(windowOptions.height).toBe(860);
    expect(windowOptions.title).toBe(gameLibraryWindowTitle);
    expect(windowOptions.show).toBe(false);
    expect(windowOptions.webPreferences.contextIsolation).toBe(true);
    expect(windowOptions.webPreferences.nodeIntegration).toBe(false);
    expect(windowOptions.webPreferences.sandbox).toBe(true);
    expect(windowOptions.webPreferences.preload).toContain("/src/preload/index.ts");
  });

  it("initializes the embedded renderer script without startup errors", () => {
    const html = buildGameLibraryShellHtml();
    const scriptMatch = html.match(/<script>([\s\S]*)<\/script>/);

    expect(scriptMatch).toBeTruthy();

    const elements = new Map<string, Record<string, unknown>>();
    const storage = new Map<string, string>();

    function createStubElement(): Record<string, unknown> {
      return {
        value: "",
        checked: false,
        disabled: false,
        textContent: "",
        className: "",
        innerHTML: "",
        dataset: {},
        href: "",
        target: "",
        rel: "",
        name: "",
        type: "",
        appendChild() {},
        addEventListener() {},
        replaceChildren() {}
      };
    }

    const document = {
      getElementById(id: string) {
        if (!elements.has(id)) {
          elements.set(id, createStubElement());
        }

        return elements.get(id) ?? null;
      },
      querySelectorAll() {
        return [];
      },
      createElement() {
        return createStubElement();
      }
    };

    const context: Record<string, unknown> = {
      console,
      document,
      localStorage: {
        getItem(key: string) {
          return storage.get(key) ?? null;
        },
        setItem(key: string, value: string) {
          storage.set(key, value);
        },
        removeItem(key: string) {
          storage.delete(key);
        }
      }
    };
    context.globalThis = context;

    expect(() => {
      new vm.Script(scriptMatch?.[1] ?? "").runInNewContext(context);
    }).not.toThrow();
  });

  it("restores the previous review session from local storage and requires fresh apply confirmation", async () => {
    const html = buildGameLibraryShellHtml();
    const scriptMatch = html.match(/<script>([\s\S]*)<\/script>/);

    expect(scriptMatch).toBeTruthy();

    const elements = new Map<string, Record<string, unknown>>();
    const storage = new Map<string, string>();

    function createStubElement(): Record<string, unknown> {
      return {
        value: "",
        checked: false,
        disabled: false,
        textContent: "",
        className: "",
        innerHTML: "",
        dataset: {},
        href: "",
        target: "",
        rel: "",
        name: "",
        type: "",
        appendChild() {},
        addEventListener() {},
        replaceChildren() {}
      };
    }

    storage.set(
      "top10.game-library.renderer-state.v1",
      JSON.stringify({
        workflowForm: {
          steamUserDataRoot: "/Steam/userdata",
          steamUserId: "123456",
          backupRootPath: "/tmp/backups",
          stagingRootPath: "/tmp/staging",
          libraryFoldersPath: "",
          jsonOutputPath: "",
          appIds: "570",
          selectedKinds: "grid,hero",
          forceRefresh: true
        },
        selectedCandidateIdsByAppId: {},
        lastWorkflowResult: {
          summary: {
            title: "Workflow summary",
            lines: ["One game reviewed."]
          },
          gameReviews: [
            {
              title: "Dota 2",
              lines: ["Ready for review"]
            }
          ],
          gameResults: [
            {
              appId: 570,
              title: "Dota 2",
              review: {
                title: "Dota 2",
                lines: ["Ready for review"]
              },
              selectedCandidates: [],
              candidateOptionsByKind: {},
              selectedCandidateIdsByKind: {},
              metadataFailures: [],
              replacementCount: 0,
              hasPlannedBatch: true,
              hasStagedBatch: true,
              hasAppliedBatch: false
            }
          ],
          processedGameCount: 1,
          appliedGameCount: 0
        }
      })
    );

    const document = {
      getElementById(id: string) {
        if (!elements.has(id)) {
          elements.set(id, createStubElement());
        }

        return elements.get(id) ?? null;
      },
      querySelectorAll() {
        return [];
      },
      createElement() {
        return createStubElement();
      }
    };

    const bridge = {
      appName: "Game Library Beautifier",
      version: "0.1.0",
      landingSections: ["scan libraries"],
      runtime: "electron-shell",
      discoverDefaults: async () => ({
        suggestedSettings: {},
        discoveredSteamUserIds: []
      }),
      pickPath: async () => ({ canceled: true }),
      loadSettings: async () => ({ settings: {}, hasApiKey: false }),
      saveSettings: async () => ({ settings: {}, hasApiKey: false }),
      runWorkflow: async () => {
        throw new Error("not used in this test");
      }
    };

    const context: Record<string, unknown> = {
      console,
      document,
      localStorage: {
        getItem(key: string) {
          return storage.get(key) ?? null;
        },
        setItem(key: string, value: string) {
          storage.set(key, value);
        },
        removeItem(key: string) {
          storage.delete(key);
        }
      },
      top10GameLibrary: bridge,
      setTimeout,
      clearTimeout
    };
    context.globalThis = context;

    new vm.Script(scriptMatch?.[1] ?? "").runInNewContext(context);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(elements.get("workflow-status")?.textContent).toBe(
      "Restored previous review session. Confirm apply again before file changes."
    );
    expect(elements.get("confirm-apply")?.checked).toBe(false);
    expect(elements.get("steam-user-id")?.value).toBe("123456");
    expect(elements.get("force-refresh")?.checked).toBe(true);
  });
});