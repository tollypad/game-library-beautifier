# Game Library Beautifier Prompt

## Goal

Continue implementation of the first shipping app: scan Steam libraries, rank artwork replacements, and export before/after summaries.

## Current State

Implemented modules:

- `src/cli/runSteamArtworkWorkflow.ts`
- `src/cli/writeWorkflowJsonOutput.ts`
- `src/main/discoverDesktopDefaults.ts`
- `src/main/discoveryHandlers.ts`
- `src/main/electronApp.ts`
- `src/main/settingsHandlers.ts`
- `src/main/settingsStore.ts`
- `src/main/pathPickerHandlers.ts`
- `src/main/workflowHandlers.ts`
- `src/preload/index.ts`
- `src/shell/discoveryBridge.ts`
- `src/shell/settingsBridge.ts`
- `src/shell/pathPickerBridge.ts`
- `src/shell/workflowBridge.ts`
- `src/core/steam/scanSteamLibraries.ts`
- `src/core/steam/scanInstalledSteamGames.ts`
- `src/core/steam/planArtworkFileOperations.ts`
- `src/core/steam/stageArtworkDownloads.ts`
- `src/core/steam/applyStagedArtworkBatch.ts`
- `src/core/steam/runSteamArtworkWorkflow.ts`
- `src/core/metadata/steamGridDbClient.ts`
- `src/core/metadata/steamGridDbCache.ts`
- `src/core/metadata/fetchSteamGridDbCandidates.ts`
- `src/core/metadata/resolveSteamGridArtwork.ts`
- `src/core/matching/rankArtworkCandidates.ts`
- `src/core/export/buildComparisonSnapshot.ts`

## Next Good Tasks

1. Improve the CLI and desktop workflow with clearer progress and failure messaging.
2. Add explicit export/import or named review sessions beyond the current local renderer persistence.
3. Finalize production code signing and notarization details for macOS and Windows release pipelines.
4. Keep explicit path-validation checks in front of any file mutation code.
5. Keep expanding tests around cache behavior, staging, apply/undo safety, orchestration, IPC request validation, path handling, and manifest edge cases.

## Constraints

- Steam only in v1.
- No AI tagging.
- No social or cloud features.
- Preserve a safe backup-and-undo path before any write operations.
- Do not hard-code SteamGridDB credentials; use explicit API-key injection or environment-based configuration only.
