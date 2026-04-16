export const gameLibraryLandingSections = [
  "scan libraries",
  "review artwork candidates",
  "apply replacements safely",
  "export before-after snapshot"
] as const;

export interface GameLibraryShellDocumentOptions {
  title?: string;
}

export function buildGameLibraryShellDocument(
  options: GameLibraryShellDocumentOptions = {}
): string {
  const title = options.title ?? "Game Library Beautifier";
  const serializedSections = JSON.stringify(gameLibraryLandingSections);

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
    <style>
      :root {
        color-scheme: dark;
        --bg: #09111b;
        --panel: rgba(13, 24, 38, 0.88);
        --line: rgba(140, 171, 203, 0.24);
        --ink: #f3f7fb;
        --muted: #9fb5c8;
        --accent: #8ee3c1;
        --accent-2: #f1c56d;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        min-height: 100vh;
        font-family: "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif;
        color: var(--ink);
        background:
          radial-gradient(circle at top left, rgba(142, 227, 193, 0.16), transparent 30%),
          radial-gradient(circle at top right, rgba(241, 197, 109, 0.14), transparent 28%),
          linear-gradient(180deg, #08101a 0%, #101c2a 100%);
      }

      main {
        width: min(1040px, calc(100vw - 32px));
        margin: 0 auto;
        padding: 48px 0 64px;
      }

      .hero {
        display: grid;
        gap: 18px;
        padding: 28px;
        border: 1px solid var(--line);
        border-radius: 28px;
        background: linear-gradient(180deg, rgba(12, 22, 35, 0.92), rgba(9, 18, 30, 0.85));
        box-shadow: 0 24px 80px rgba(0, 0, 0, 0.28);
      }

      .eyebrow {
        font-family: "Avenir Next Condensed", "Arial Narrow", sans-serif;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: var(--accent);
        font-size: 0.82rem;
      }

      h1 {
        margin: 0;
        font-size: clamp(2.3rem, 5vw, 4.8rem);
        line-height: 0.95;
      }

      p {
        margin: 0;
        color: var(--muted);
        font-size: 1.02rem;
        line-height: 1.6;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 16px;
        margin-top: 22px;
      }

      .card {
        padding: 18px;
        border-radius: 22px;
        border: 1px solid var(--line);
        background: var(--panel);
      }

      .card strong {
        display: block;
        margin-bottom: 10px;
        font-family: "Avenir Next Condensed", "Arial Narrow", sans-serif;
        letter-spacing: 0.04em;
      }

      .callout {
        margin-top: 22px;
        padding: 16px 18px;
        border-left: 4px solid var(--accent-2);
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.04);
      }

      .settings-panel {
        margin-top: 20px;
        display: grid;
        gap: 14px;
        padding: 20px;
        border-radius: 22px;
        border: 1px solid var(--line);
        background: rgba(255, 255, 255, 0.03);
      }

      .panel-title {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 12px;
      }

      .panel-title strong {
        font-family: "Avenir Next Condensed", "Arial Narrow", sans-serif;
        font-size: 1.12rem;
        letter-spacing: 0.05em;
        text-transform: uppercase;
      }

      .panel-title span {
        color: var(--muted);
        font-size: 0.88rem;
      }

      .workflow {
        margin-top: 20px;
        display: grid;
        gap: 14px;
      }

      .workflow-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 14px;
      }

      label {
        display: grid;
        gap: 8px;
        color: var(--muted);
        font-size: 0.94rem;
      }

      input {
        width: 100%;
        padding: 12px 14px;
        border-radius: 14px;
        border: 1px solid var(--line);
        background: rgba(255, 255, 255, 0.04);
        color: var(--ink);
      }

      .field-row {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 10px;
        align-items: center;
      }

      .field-row button {
        white-space: nowrap;
      }

      .toggle-row {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;
      }

      .action-row {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }

      .toggle {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 14px;
        border-radius: 14px;
        border: 1px solid var(--line);
        background: rgba(255, 255, 255, 0.04);
      }

      .toggle input {
        width: auto;
        margin: 0;
      }

      button {
        padding: 14px 18px;
        border: 0;
        border-radius: 999px;
        background: linear-gradient(135deg, var(--accent), #65c6ff);
        color: #061018;
        font-family: "Avenir Next Condensed", "Arial Narrow", sans-serif;
        font-size: 1rem;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        cursor: pointer;
      }

      button:disabled {
        cursor: wait;
        opacity: 0.7;
      }

      button.secondary {
        padding: 12px 16px;
        border: 1px solid var(--line);
        background: rgba(255, 255, 255, 0.06);
        color: var(--ink);
      }

      pre {
        margin: 0;
        padding: 16px 18px;
        border-radius: 18px;
        border: 1px solid var(--line);
        background: rgba(255, 255, 255, 0.04);
        color: var(--ink);
        white-space: pre-wrap;
        word-break: break-word;
        font-family: "SF Mono", "Menlo", monospace;
        line-height: 1.5;
      }

      code {
        font-family: "SF Mono", "Menlo", monospace;
        color: var(--ink);
      }

      .results-panel {
        display: grid;
        gap: 12px;
      }

      .results-summary,
      .review-card {
        display: grid;
        gap: 8px;
        padding: 18px;
        border-radius: 18px;
        border: 1px solid var(--line);
        background: rgba(255, 255, 255, 0.04);
      }

      .results-summary strong,
      .review-card strong {
        font-family: "Avenir Next Condensed", "Arial Narrow", sans-serif;
        letter-spacing: 0.04em;
      }

      .summary-lines,
      .review-lines {
        display: grid;
        gap: 6px;
        color: var(--muted);
      }

      .review-list {
        display: grid;
        gap: 12px;
      }

      .review-meta,
      .candidate-list,
      .candidate-reasons {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .pill {
        display: inline-flex;
        align-items: center;
        padding: 6px 10px;
        border-radius: 999px;
        border: 1px solid var(--line);
        background: rgba(255, 255, 255, 0.05);
        color: var(--muted);
        font-size: 0.82rem;
      }

      .candidate-card {
        display: grid;
        gap: 8px;
        padding: 14px;
        border-radius: 16px;
        border: 1px solid var(--line);
        background: rgba(255, 255, 255, 0.02);
      }

      .candidate-title-row {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        align-items: baseline;
      }

      .candidate-link {
        color: var(--accent);
        font-size: 0.9rem;
        text-decoration: none;
      }

      .candidate-link:hover {
        text-decoration: underline;
      }
    </style>
  </head>
  <body>
    <main>
      <section class="hero">
        <div class="eyebrow">Desktop Shell Preview</div>
        <h1>${title}</h1>
        <p>
          The Electron shell is now wired around the existing TypeScript workflow. The UI is still intentionally
          thin: the current goal is to expose a safe desktop entrypoint before adding heavier renderer logic.
        </p>

        <div class="grid" id="sections"></div>

        <div class="callout" id="runtime"></div>

        <section class="settings-panel">
          <div class="panel-title">
            <strong>Desktop Settings</strong>
            <span>Stored locally in the Electron app data directory.</span>
          </div>

          <label>
            SteamGridDB API key
            <input id="steamgriddb-api-key" type="password" placeholder="Leave blank to keep the currently saved key" />
          </label>

          <div class="toggle-row">
            <label class="toggle"><input id="clear-api-key" type="checkbox" /> Clear saved API key</label>
          </div>

          <button id="save-settings" type="button">Save Settings</button>
          <pre id="settings-status">Loading desktop settings...</pre>
        </section>

        <form class="workflow" id="workflow-form">
          <div class="workflow-grid">
            <label>
              Steam userdata root
              <div class="field-row">
                <input id="steam-userdata-root" name="steamUserDataRoot" placeholder="/Users/you/.../Steam/userdata" required />
                <button id="browse-steam-userdata-root" class="secondary" type="button">Browse</button>
              </div>
            </label>
            <label>
              Steam user id
              <input id="steam-user-id" name="steamUserId" placeholder="123456789" required />
            </label>
            <label>
              Backup root
              <div class="field-row">
                <input id="backup-root" name="backupRootPath" placeholder="/tmp/top10-steam-backups" required />
                <button id="browse-backup-root" class="secondary" type="button">Browse</button>
              </div>
            </label>
            <label>
              Staging root
              <div class="field-row">
                <input id="staging-root" name="stagingRootPath" placeholder="/tmp/top10-steam-staging" required />
                <button id="browse-staging-root" class="secondary" type="button">Browse</button>
              </div>
            </label>
            <label>
              Library folders path
              <div class="field-row">
                <input id="library-folders" name="libraryFoldersPath" placeholder="Optional explicit libraryfolders.vdf path" />
                <button id="browse-library-folders" class="secondary" type="button">Browse</button>
              </div>
            </label>
            <label>
              App ids
              <input id="app-ids" name="appIds" placeholder="Optional comma-separated Steam app ids" />
            </label>
            <label>
              Artwork kinds
              <input id="kinds" name="kinds" value="grid,hero" placeholder="grid,hero,logo,icon" />
            </label>
            <label>
              JSON export path
              <div class="field-row">
                <input id="json-output" name="jsonOutputPath" placeholder="Optional workflow export path" />
                <button id="browse-json-output" class="secondary" type="button">Browse</button>
              </div>
            </label>
          </div>

          <div class="toggle-row">
            <label class="toggle"><input id="force-refresh" type="checkbox" /> Force refresh metadata</label>
            <label class="toggle"><input id="confirm-apply" type="checkbox" /> Confirm final apply after review</label>
          </div>

          <div class="action-row">
            <button id="run-workflow" type="submit">Run Dry Run</button>
            <button id="apply-workflow" class="secondary" type="button">Apply Selected Artwork</button>
          </div>
          <pre id="workflow-hint">Dry-run will stage replacements without changing Steam files.</pre>
          <pre id="workflow-status">Workflow idle. Dry-run is the default.</pre>
          <section class="results-panel" id="workflow-results">
            <article class="results-summary" id="workflow-summary">
              <strong>Workflow summary</strong>
              <div class="summary-lines">
                <span>No workflow result yet.</span>
              </div>
            </article>
            <div class="review-list" id="workflow-review-list"></div>
          </section>
        </form>
      </section>
    </main>

    <script>
      const fallbackBridge = {
        appName: "Game Library Beautifier",
        version: "0.1.0",
        landingSections: ${serializedSections},
        runtime: "electron-shell",
        discoverDefaults: async function () {
          return {
            suggestedSettings: {
              backupRootPath: "/tmp/top10/backups",
              stagingRootPath: "/tmp/top10/staging",
              jsonOutputPath: "/tmp/top10/workflow-output.json",
              selectedKinds: ["grid", "hero"]
            },
            discoveredSteamUserIds: []
          };
        },
        pickPath: async function () {
          return { canceled: true };
        },
        loadSettings: async function () {
          return { settings: {}, hasApiKey: false };
        },
        saveSettings: async function () {
          throw new Error("Electron bridge unavailable. Start the shell through the app dev script.");
        },
        runWorkflow: async function () {
          throw new Error("Electron bridge unavailable. Start the shell through the app dev script.");
        }
      };

      const bridge = globalThis.top10GameLibrary ?? fallbackBridge;
      const sections = document.getElementById("sections");
      const runtime = document.getElementById("runtime");
      const workflowForm = document.getElementById("workflow-form");
      const workflowHint = document.getElementById("workflow-hint");
      const workflowStatus = document.getElementById("workflow-status");
      const workflowButton = document.getElementById("run-workflow");
      const applyWorkflowButton = document.getElementById("apply-workflow");
      const workflowSummary = document.getElementById("workflow-summary");
      const workflowReviewList = document.getElementById("workflow-review-list");
      const saveSettingsButton = document.getElementById("save-settings");
      const settingsStatus = document.getElementById("settings-status");
      const confirmApplyToggle = document.getElementById("confirm-apply");
      const rendererStateStorageKey = "top10.game-library.renderer-state.v1";
      let lastWorkflowResult = null;
      let isWorkflowRunning = false;
      let activeWorkflowMode = "dry-run";

      if (sections) {
        for (const label of bridge.landingSections) {
          const card = document.createElement("article");
          card.className = "card";

          const title = document.createElement("strong");
          title.textContent = label;
          card.appendChild(title);

          const description = document.createElement("p");
          description.textContent = "Domain logic already exists for this workflow slice.";
          card.appendChild(description);

          sections.appendChild(card);
        }
      }

      if (runtime) {
        const runtimeTitle = document.createElement("strong");
        runtimeTitle.textContent = bridge.appName;
        runtime.appendChild(runtimeTitle);

        const runtimeMeta = document.createElement("p");
        runtimeMeta.textContent = "Runtime: " + bridge.runtime + " · Version: " + bridge.version;
        runtime.appendChild(runtimeMeta);

        const runtimeDescription = document.createElement("p");
        runtimeDescription.textContent =
          "This shell can now invoke the workflow through a typed Electron bridge. Dry-run remains the safe default.";
        runtime.appendChild(runtimeDescription);
      }

      initializePathPickers();
      initializeWorkflowPersistence();

      if (saveSettingsButton && settingsStatus) {
        saveSettingsButton.addEventListener("click", async function () {
          saveSettingsButton.disabled = true;
          settingsStatus.textContent = "Saving desktop settings...";

          try {
            const settingsState = await bridge.saveSettings(buildSettingsRequest());
            applySettingsToForm(settingsState.settings);
            persistRendererState();
            settingsStatus.textContent = buildSettingsStatusMessage(settingsState.hasApiKey, "Desktop settings saved.");
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            settingsStatus.textContent = "Failed to save settings: " + message;
          } finally {
            saveSettingsButton.disabled = false;
            const clearApiKeyToggle = document.getElementById("clear-api-key");
            if (clearApiKeyToggle) {
              clearApiKeyToggle.checked = false;
            }

            const apiKeyField = document.getElementById("steamgriddb-api-key");
            if (apiKeyField && typeof apiKeyField.value === "string") {
              apiKeyField.value = "";
            }
          }
        });
      }

      if (confirmApplyToggle) {
        confirmApplyToggle.addEventListener("change", function () {
          updateWorkflowActionState();
        });
      }

      updateWorkflowActionState();
      void initializeSettings();

      if (workflowForm && workflowStatus && workflowButton) {
        workflowForm.addEventListener("submit", async function (event) {
          event.preventDefault();

          await executeWorkflow(false);
        });
      }

      if (applyWorkflowButton) {
        applyWorkflowButton.addEventListener("click", async function () {
          await executeWorkflow(true);
        });
      }

      function initializePathPickers() {
        registerPathPickerButton("browse-steam-userdata-root", "steam-userdata-root", {
          kind: "directory",
          title: "Choose Steam userdata root"
        });
        registerPathPickerButton("browse-backup-root", "backup-root", {
          kind: "directory",
          title: "Choose backup root"
        });
        registerPathPickerButton("browse-staging-root", "staging-root", {
          kind: "directory",
          title: "Choose staging root"
        });
        registerPathPickerButton("browse-library-folders", "library-folders", {
          kind: "file",
          title: "Choose libraryfolders.vdf"
        });
        registerPathPickerButton("browse-json-output", "json-output", {
          kind: "save-json",
          title: "Choose workflow export path"
        });
      }

      function registerPathPickerButton(buttonId, inputId, request) {
        const button = document.getElementById(buttonId);
        if (!button) {
          return;
        }

        button.addEventListener("click", async function () {
          button.disabled = true;

          try {
            const result = await bridge.pickPath({
              kind: request.kind,
              title: request.title,
              defaultPath: readOptionalFieldValue(inputId)
            });

            if (!result.canceled && result.path) {
              setFieldValue(inputId, result.path);
              persistRendererState();
            }
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            if (settingsStatus) {
              settingsStatus.textContent = "Failed to open picker: " + message;
            }
          } finally {
            button.disabled = false;
          }
        });
      }

      function buildWorkflowRequest(applyChanges) {
        const request = {
          steamUserDataRoot: readFieldValue("steam-userdata-root"),
          steamUserId: readFieldValue("steam-user-id"),
          backupRootPath: readFieldValue("backup-root"),
          stagingRootPath: readFieldValue("staging-root"),
          forceRefresh: readCheckboxValue("force-refresh"),
          apply: applyChanges,
          confirmApply: applyChanges && readCheckboxValue("confirm-apply")
        };

        const libraryFoldersPath = readOptionalFieldValue("library-folders");
        if (libraryFoldersPath) {
          request.libraryFoldersPath = libraryFoldersPath;
        }

        const jsonOutputPath = readOptionalFieldValue("json-output");
        if (jsonOutputPath) {
          request.jsonOutputPath = jsonOutputPath;
        }

        const gameAppIds = parseNumberList(readOptionalFieldValue("app-ids"));
        if (gameAppIds.length > 0) {
          request.gameAppIds = gameAppIds;
        }

        const selectedKinds = parseStringList(readOptionalFieldValue("kinds"));
        if (selectedKinds.length > 0) {
          request.selectedKinds = selectedKinds;
        }

        const selectedCandidateIdsByAppId = collectSelectedCandidateIds();
        if (Object.keys(selectedCandidateIdsByAppId).length > 0) {
          request.selectedCandidateIdsByAppId = selectedCandidateIdsByAppId;
        }

        return request;
      }

      async function executeWorkflow(applyChanges) {
        if (!workflowStatus) {
          return;
        }

        if (applyChanges && !lastWorkflowResult) {
          workflowStatus.textContent = "Run a dry run before apply.";
          updateWorkflowActionState();
          return;
        }

        if (applyChanges && !readCheckboxValue("confirm-apply")) {
          workflowStatus.textContent = "Apply is blocked until final confirmation is checked.";
          updateWorkflowActionState();
          return;
        }

        activeWorkflowMode = applyChanges ? "apply" : "dry-run";
        isWorkflowRunning = true;
        updateWorkflowActionState();
        workflowStatus.textContent = applyChanges ? "Applying selected artwork..." : "Running dry run...";
        renderWorkflowPlaceholder(
          applyChanges ? "Applying selected artwork..." : "Workflow running...",
          applyChanges
            ? "Creating backups and copying the selected artwork into Steam."
            : "Collecting summary and review details."
        );

        try {
          const request = buildWorkflowRequest(applyChanges);
          const result = await bridge.runWorkflow(request);
          lastWorkflowResult = result;
          workflowStatus.textContent =
            "Workflow completed. Processed games: " + result.processedGameCount + ". Applied games: " + result.appliedGameCount + ".";

          if (confirmApplyToggle) {
            confirmApplyToggle.checked = false;
          }

          renderWorkflowResult(result);
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          workflowStatus.textContent = "Workflow failed.";
          renderWorkflowPlaceholder("Workflow failed.", message);
        } finally {
          isWorkflowRunning = false;
          updateWorkflowActionState();
        }
      }

      function buildSettingsRequest() {
        const request = {
          steamUserDataRoot: readOptionalFieldValue("steam-userdata-root"),
          steamUserId: readOptionalFieldValue("steam-user-id"),
          backupRootPath: readOptionalFieldValue("backup-root"),
          stagingRootPath: readOptionalFieldValue("staging-root"),
          clearApiKey: readCheckboxValue("clear-api-key")
        };

        const libraryFoldersPath = readOptionalFieldValue("library-folders");
        if (libraryFoldersPath) {
          request.libraryFoldersPath = libraryFoldersPath;
        }

        const jsonOutputPath = readOptionalFieldValue("json-output");
        if (jsonOutputPath) {
          request.jsonOutputPath = jsonOutputPath;
        }

        const gameAppIds = parseNumberList(readOptionalFieldValue("app-ids"));
        if (gameAppIds.length > 0) {
          request.gameAppIds = gameAppIds;
        }

        const selectedKinds = parseStringList(readOptionalFieldValue("kinds"));
        if (selectedKinds.length > 0) {
          request.selectedKinds = selectedKinds;
        }

        const steamGridDbApiKey = readOptionalFieldValue("steamgriddb-api-key");
        if (steamGridDbApiKey) {
          request.steamGridDbApiKey = steamGridDbApiKey;
        }

        return request;
      }

      async function initializeSettings() {
        if (!settingsStatus) {
          return;
        }

        try {
          const settingsState = await bridge.loadSettings();
          applySettingsToForm(settingsState.settings);
          const discoveryResult = await bridge.discoverDefaults();
          applySuggestedSettingsToEmptyFields(discoveryResult.suggestedSettings);
          settingsStatus.textContent = buildSettingsStatusMessage(
            settingsState.hasApiKey,
            buildDiscoveryPrefix(discoveryResult)
          );
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          settingsStatus.textContent = "Failed to load desktop settings: " + message;
        } finally {
          restoreRendererState();
          updateWorkflowActionState();
        }
      }

      function initializeWorkflowPersistence() {
        if (!workflowForm) {
          return;
        }

        workflowForm.addEventListener("input", function () {
          persistRendererState();
        });

        workflowForm.addEventListener("change", function () {
          persistRendererState();
        });
      }

      function applySettingsToForm(settings) {
        setFieldValue("steam-userdata-root", settings.steamUserDataRoot);
        setFieldValue("steam-user-id", settings.steamUserId);
        setFieldValue("backup-root", settings.backupRootPath);
        setFieldValue("staging-root", settings.stagingRootPath);
        setFieldValue("library-folders", settings.libraryFoldersPath);
        setFieldValue("json-output", settings.jsonOutputPath);

        if (Array.isArray(settings.gameAppIds)) {
          setFieldValue("app-ids", settings.gameAppIds.join(","));
        }

        if (Array.isArray(settings.selectedKinds)) {
          setFieldValue("kinds", settings.selectedKinds.join(","));
        }
      }

      function applySuggestedSettingsToEmptyFields(settings) {
        setFieldValueIfBlank("steam-userdata-root", settings.steamUserDataRoot);
        setFieldValueIfBlank("steam-user-id", settings.steamUserId);
        setFieldValueIfBlank("backup-root", settings.backupRootPath);
        setFieldValueIfBlank("staging-root", settings.stagingRootPath);
        setFieldValueIfBlank("library-folders", settings.libraryFoldersPath);
        setFieldValueIfBlank("json-output", settings.jsonOutputPath);

        if (Array.isArray(settings.gameAppIds) && readFieldValue("app-ids") === "") {
          setFieldValue("app-ids", settings.gameAppIds.join(","));
        }

        if (Array.isArray(settings.selectedKinds) && readFieldValue("kinds") === "") {
          setFieldValue("kinds", settings.selectedKinds.join(","));
        }
      }

      function setFieldValue(id, value) {
        if (typeof value !== "string") {
          return;
        }

        const element = document.getElementById(id);
        if (element && typeof element.value === "string") {
          element.value = value;
        }
      }

      function setFieldValueIfBlank(id, value) {
        if (readFieldValue(id) === "") {
          setFieldValue(id, value);
        }
      }

      function buildSettingsStatusMessage(hasApiKey, prefix) {
        const apiKeyStatus = hasApiKey ? "SteamGridDB API key is saved." : "No SteamGridDB API key is saved yet.";
        return prefix + " " + apiKeyStatus;
      }

      function buildDiscoveryPrefix(discoveryResult) {
        if (Array.isArray(discoveryResult.discoveredSteamUserIds) && discoveryResult.discoveredSteamUserIds.length > 1) {
          return "Desktop settings loaded. Detected multiple Steam user ids; choose one manually.";
        }

        if (discoveryResult.suggestedSettings && discoveryResult.suggestedSettings.libraryFoldersPath) {
          return "Desktop settings loaded. Common Steam paths were suggested automatically.";
        }

        return "Desktop settings loaded. Local backup and staging defaults were suggested.";
      }

      function renderWorkflowPlaceholder(titleText, detailLine) {
        renderSummaryCard(titleText, [detailLine]);
        if (workflowReviewList) {
          workflowReviewList.replaceChildren();
        }
      }

      function renderWorkflowResult(result) {
        const summaryLines = result.summary.lines.slice();
        if (result.jsonOutputPath) {
          summaryLines.push("JSON export: " + result.jsonOutputPath);
        }

        renderSummaryCard(result.summary.title, summaryLines);
        if (!workflowReviewList) {
          return;
        }

        workflowReviewList.replaceChildren();
        const gameResults = Array.isArray(result.gameResults) && result.gameResults.length > 0
          ? result.gameResults
          : result.gameReviews.map(function (review) {
              return {
                title: review.title,
                review: review,
                candidateOptionsByKind: {},
                selectedCandidateIdsByKind: {},
                metadataFailures: [],
                selectedCandidates: [],
                replacementCount: 0,
                hasPlannedBatch: false,
                hasStagedBatch: false,
                hasAppliedBatch: false
              };
            });

        for (const review of gameResults) {
          const card = document.createElement("article");
          card.className = "review-card";

          const title = document.createElement("strong");
          title.textContent = review.title || review.review.title;
          card.appendChild(title);

          const meta = document.createElement("div");
          meta.className = "review-meta";
          appendPill(meta, review.replacementCount + " replacement(s)");
          appendPill(meta, review.metadataFailures.length + " failure(s)");
          if (review.hasPlannedBatch) {
            appendPill(meta, "planned");
          }
          if (review.hasStagedBatch) {
            appendPill(meta, "staged");
          }
          if (review.hasAppliedBatch) {
            appendPill(meta, "applied");
          }
          card.appendChild(meta);

          const lines = document.createElement("div");
          lines.className = "review-lines";
          for (const line of review.review.lines) {
            const item = document.createElement("span");
            item.textContent = line;
            lines.appendChild(item);
          }

          card.appendChild(lines);

          if (Array.isArray(review.metadataFailures) && review.metadataFailures.length > 0) {
            const failureRow = document.createElement("div");
            failureRow.className = "candidate-reasons";
            for (const failure of review.metadataFailures) {
              appendPill(failureRow, failure);
            }
            card.appendChild(failureRow);
          }

          if (Array.isArray(review.selectedCandidates) && review.selectedCandidates.length > 0) {
            const candidateList = document.createElement("div");
            candidateList.className = "review-list";

            const candidateKinds = Object.keys(review.candidateOptionsByKind || {});
            for (const kind of candidateKinds) {
              const candidates = review.candidateOptionsByKind[kind] || [];
              for (const candidate of candidates) {
                const candidateCard = document.createElement("section");
                candidateCard.className = "candidate-card";

                const titleRow = document.createElement("div");
                titleRow.className = "candidate-title-row";

                const candidateTitle = document.createElement("strong");
                candidateTitle.textContent = candidate.kind + " · " + candidate.width + "x" + candidate.height;
                titleRow.appendChild(candidateTitle);

                const score = document.createElement("span");
                score.className = "pill";
                score.textContent = "score " + candidate.rankingScore;
                titleRow.appendChild(score);

                candidateCard.appendChild(titleRow);

                const selectorLabel = document.createElement("label");
                selectorLabel.className = "toggle";
                const selector = document.createElement("input");
                selector.type = "radio";
                selector.name = "candidate-choice-" + review.appId + "-" + candidate.kind;
                selector.value = candidate.id;
                selector.dataset.appId = String(review.appId);
                selector.dataset.kind = candidate.kind;
                selector.checked = review.selectedCandidateIdsByKind[candidate.kind] === candidate.id;
                selector.addEventListener("change", function () {
                  if (confirmApplyToggle) {
                    confirmApplyToggle.checked = false;
                  }

                  persistRendererState();
                  updateWorkflowActionState();
                });
                selectorLabel.appendChild(selector);
                const selectorText = document.createElement("span");
                selectorText.textContent = selector.checked ? "Selected candidate" : "Use this candidate";
                selectorLabel.appendChild(selectorText);
                candidateCard.appendChild(selectorLabel);

                const candidateMeta = document.createElement("div");
                candidateMeta.className = "candidate-list";
                appendPill(candidateMeta, candidate.mimeType);
                if (candidate.authorName) {
                  appendPill(candidateMeta, "by " + candidate.authorName);
                }
                if (typeof candidate.likes === "number") {
                  appendPill(candidateMeta, candidate.likes + " likes");
                }
                if (candidate.animated === true) {
                  appendPill(candidateMeta, "animated");
                }
                if (candidate.nsfw === true) {
                  appendPill(candidateMeta, "nsfw");
                }
                candidateCard.appendChild(candidateMeta);

                if (Array.isArray(candidate.rankingReasons) && candidate.rankingReasons.length > 0) {
                  const reasons = document.createElement("div");
                  reasons.className = "candidate-reasons";
                  for (const reason of candidate.rankingReasons) {
                    appendPill(reasons, reason);
                  }
                  candidateCard.appendChild(reasons);
                }

                const candidateLink = document.createElement("a");
                candidateLink.className = "candidate-link";
                candidateLink.href = candidate.remoteUrl;
                candidateLink.target = "_blank";
                candidateLink.rel = "noreferrer";
                candidateLink.textContent = "Open source asset";
                candidateCard.appendChild(candidateLink);

                candidateList.appendChild(candidateCard);
              }
            }

            card.appendChild(candidateList);
          }

          workflowReviewList.appendChild(card);
        }

        updateWorkflowActionState();
        persistRendererState();
      }

      function appendPill(container, label) {
        const pill = document.createElement("span");
        pill.className = "pill";
        pill.textContent = label;
        container.appendChild(pill);
      }

      function updateWorkflowActionState() {
        if (!workflowButton || !applyWorkflowButton || !workflowHint) {
          return;
        }

        const confirmApply = readCheckboxValue("confirm-apply");
        const overrideCount = countPendingOverrides();
        const hasReviewResult = Boolean(lastWorkflowResult);

        if (isWorkflowRunning) {
          workflowButton.textContent = activeWorkflowMode === "apply" ? "Run Dry Run" : "Running Dry Run...";
          applyWorkflowButton.textContent = activeWorkflowMode === "apply" ? "Applying Artwork..." : "Apply Selected Artwork";
          workflowButton.disabled = true;
          applyWorkflowButton.disabled = true;
          workflowHint.textContent = "Workflow is running. Candidate selections are locked until it finishes.";
          return;
        }

        workflowButton.textContent = hasReviewResult && overrideCount > 0 ? "Rerun Dry Run" : "Run Dry Run";
        workflowButton.disabled = false;
        applyWorkflowButton.textContent = "Apply Selected Artwork";
        applyWorkflowButton.disabled = !hasReviewResult || !confirmApply;

        if (!hasReviewResult) {
          workflowHint.textContent = "Run a dry run first. Review candidates before unlocking the final apply step.";
          return;
        }

        workflowHint.textContent = !confirmApply
          ? overrideCount > 0
            ? String(overrideCount) + " candidate override(s) are pending. Review them, then confirm apply to unlock file changes."
            : "Review the dry-run result, then confirm apply to unlock Steam file changes."
          : overrideCount > 0
            ? String(overrideCount) + " candidate override(s) will be applied in the next confirmed apply run."
            : "Confirmed apply will back up files and copy the currently selected artwork into Steam.";
      }

      function collectSelectedCandidateIds() {
        const selectedCandidateIdsByAppId = {};
        const selectors = document.querySelectorAll('input[type="radio"][data-app-id][data-kind]:checked');

        for (const selector of selectors) {
          const appId = selector.dataset.appId;
          const kind = selector.dataset.kind;
          const candidateId = selector.value;

          if (!appId || !kind || !candidateId) {
            continue;
          }

          if (!selectedCandidateIdsByAppId[appId]) {
            selectedCandidateIdsByAppId[appId] = {};
          }

          selectedCandidateIdsByAppId[appId][kind] = candidateId;
        }

        return selectedCandidateIdsByAppId;
      }

      function countPendingOverrides() {
        if (!lastWorkflowResult || !Array.isArray(lastWorkflowResult.gameResults)) {
          return 0;
        }

        let overrideCount = 0;
        const selectedCandidateIds = collectSelectedCandidateIds();

        for (const gameResult of lastWorkflowResult.gameResults) {
          const currentSelections = selectedCandidateIds[String(gameResult.appId)] || {};
          const baselineSelections = gameResult.selectedCandidateIdsByKind || {};

          for (const kind of Object.keys(currentSelections)) {
            if (currentSelections[kind] && currentSelections[kind] !== baselineSelections[kind]) {
              overrideCount += 1;
            }
          }
        }

        return overrideCount;
      }

      function persistRendererState() {
        const storage = getRendererStorage();
        if (!storage) {
          return;
        }

        try {
          storage.setItem(rendererStateStorageKey, JSON.stringify(buildRendererStateSnapshot()));
        } catch {
          // Ignore renderer storage write failures and continue without persistence.
        }
      }

      function restoreRendererState() {
        const state = readRendererStateSnapshot();
        if (!state) {
          return;
        }

        applyRendererFormState(state.workflowForm);

        if (confirmApplyToggle) {
          confirmApplyToggle.checked = false;
        }

        if (state.lastWorkflowResult && Array.isArray(state.lastWorkflowResult.gameResults)) {
          lastWorkflowResult = state.lastWorkflowResult;
          renderWorkflowResult(state.lastWorkflowResult);
          applyStoredCandidateSelections(state.selectedCandidateIdsByAppId);

          if (workflowStatus) {
            workflowStatus.textContent = "Restored previous review session. Confirm apply again before file changes.";
          }
        } else {
          persistRendererState();
        }
      }

      function buildRendererStateSnapshot() {
        return {
          workflowForm: {
            steamUserDataRoot: readOptionalFieldValue("steam-userdata-root"),
            steamUserId: readOptionalFieldValue("steam-user-id"),
            backupRootPath: readOptionalFieldValue("backup-root"),
            stagingRootPath: readOptionalFieldValue("staging-root"),
            libraryFoldersPath: readOptionalFieldValue("library-folders"),
            jsonOutputPath: readOptionalFieldValue("json-output"),
            appIds: readOptionalFieldValue("app-ids"),
            selectedKinds: readOptionalFieldValue("kinds"),
            forceRefresh: readCheckboxValue("force-refresh")
          },
          selectedCandidateIdsByAppId: collectSelectedCandidateIds(),
          lastWorkflowResult: lastWorkflowResult
        };
      }

      function readRendererStateSnapshot() {
        const storage = getRendererStorage();
        if (!storage) {
          return null;
        }

        try {
          const rawState = storage.getItem(rendererStateStorageKey);
          return rawState ? JSON.parse(rawState) : null;
        } catch {
          storage.removeItem(rendererStateStorageKey);
          return null;
        }
      }

      function getRendererStorage() {
        try {
          return globalThis.localStorage ?? null;
        } catch {
          return null;
        }
      }

      function applyRendererFormState(workflowFormState) {
        if (!workflowFormState) {
          return;
        }

        setFieldValue("steam-userdata-root", workflowFormState.steamUserDataRoot);
        setFieldValue("steam-user-id", workflowFormState.steamUserId);
        setFieldValue("backup-root", workflowFormState.backupRootPath);
        setFieldValue("staging-root", workflowFormState.stagingRootPath);
        setFieldValue("library-folders", workflowFormState.libraryFoldersPath);
        setFieldValue("json-output", workflowFormState.jsonOutputPath);
        setFieldValue("app-ids", workflowFormState.appIds);
        setFieldValue("kinds", workflowFormState.selectedKinds);
        setCheckboxValue("force-refresh", workflowFormState.forceRefresh === true);
      }

      function applyStoredCandidateSelections(selectedCandidateIdsByAppId) {
        if (!selectedCandidateIdsByAppId) {
          return;
        }

        const selectors = document.querySelectorAll('input[type="radio"][data-app-id][data-kind]');
        for (const selector of selectors) {
          const appId = selector.dataset.appId;
          const kind = selector.dataset.kind;
          if (!appId || !kind) {
            continue;
          }

          const persistedCandidateId = selectedCandidateIdsByAppId[appId]?.[kind];
          if (persistedCandidateId && selector.value === persistedCandidateId) {
            selector.checked = true;
          }
        }

        updateWorkflowActionState();
        persistRendererState();
      }

      function renderSummaryCard(titleText, lines) {
        if (!workflowSummary) {
          return;
        }

        workflowSummary.replaceChildren();

        const title = document.createElement("strong");
        title.textContent = titleText;
        workflowSummary.appendChild(title);

        const lineList = document.createElement("div");
        lineList.className = "summary-lines";
        for (const line of lines) {
          const item = document.createElement("span");
          item.textContent = line;
          lineList.appendChild(item);
        }

        workflowSummary.appendChild(lineList);
      }

      function readFieldValue(id) {
        const element = document.getElementById(id);
        if (!element || typeof element.value !== "string") {
          return "";
        }

        return element.value.trim();
      }

      function readOptionalFieldValue(id) {
        const value = readFieldValue(id);
        return value ? value : "";
      }

      function readCheckboxValue(id) {
        const element = document.getElementById(id);
        return Boolean(element && element.checked);
      }

      function setCheckboxValue(id, value) {
        const element = document.getElementById(id);
        if (element) {
          element.checked = value === true;
        }
      }

      function parseNumberList(value) {
        if (!value) {
          return [];
        }

        return value
          .split(",")
          .map(function (segment) {
            return Number.parseInt(segment.trim(), 10);
          })
          .filter(function (item) {
            return Number.isInteger(item) && item > 0;
          });
      }

      function parseStringList(value) {
        if (!value) {
          return [];
        }

        return value
          .split(",")
          .map(function (segment) {
            return segment.trim();
          })
          .filter(Boolean);
      }
    </script>
  </body>
</html>`;
}
