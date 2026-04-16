import { JsonFileStorageAdapter } from "@top10/shared-storage";
import { buildSummaryBlock } from "@top10/shared-ui";

import type { MetadataCandidate } from "../core/types";
import { StorageBackedSteamGridDbCache } from "../core/metadata/steamGridDbCache";
import {
  readSteamGridDbApiKeyFromEnv,
  SteamGridDbCandidateService
} from "../core/metadata/fetchSteamGridDbCandidates";
import {
  runSteamArtworkWorkflowFromDefaultInstallation,
  runSteamArtworkWorkflowFromLibraryFolders
} from "../core/steam/runSteamArtworkWorkflow";
import {
  buildSteamArtworkWorkflowUsage,
  parseSteamArtworkWorkflowArgs,
  type SteamArtworkWorkflowCliArgs
} from "./parseSteamArtworkWorkflowArgs";
import { writeWorkflowJsonOutput } from "./writeWorkflowJsonOutput";

async function main(): Promise<void> {
  const args = parseSteamArtworkWorkflowArgs(process.argv.slice(2));
  if (args.help) {
    console.log(buildSteamArtworkWorkflowUsage());
    return;
  }

  const apiKey = readSteamGridDbApiKeyFromEnv();
  if (!apiKey) {
    throw new Error("STEAMGRIDDB_API_KEY must be set before running the artwork workflow CLI.");
  }

  const cacheStorage = new JsonFileStorageAdapter<MetadataCandidate[]>(args.cacheFilePath);
  const metadataService = new SteamGridDbCandidateService({
    apiKey,
    cache: new StorageBackedSteamGridDbCache(cacheStorage)
  });
  const workflowOptions = buildWorkflowOptions(args, metadataService);

  const result = args.libraryFoldersPath
    ? await runSteamArtworkWorkflowFromLibraryFolders(args.libraryFoldersPath, workflowOptions)
    : await runSteamArtworkWorkflowFromDefaultInstallation(workflowOptions);

  if (!result) {
    console.error("No Steam libraryfolders.vdf file was found for the current platform.");
    process.exitCode = 1;
    return;
  }

  if (args.jsonOutputPath) {
    const resolvedOutputPath = await writeWorkflowJsonOutput(args.jsonOutputPath, result);
    console.log(`JSON workflow export: ${resolvedOutputPath}`);
    console.log("");
  }

  console.log(buildSummaryBlock(result.summary));
  for (const gameResult of result.gameResults) {
    console.log("");
    console.log(buildSummaryBlock(gameResult.reviewSummary));
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown artwork workflow failure";
  console.error(`Steam artwork workflow failed: ${message}`);
  console.error("");
  console.error(buildSteamArtworkWorkflowUsage());
  process.exitCode = 1;
});

function buildWorkflowOptions(
  args: SteamArtworkWorkflowCliArgs,
  metadataService: SteamGridDbCandidateService
): Parameters<typeof runSteamArtworkWorkflowFromLibraryFolders>[1] {
  const workflowOptions: Parameters<typeof runSteamArtworkWorkflowFromLibraryFolders>[1] = {
    metadataService,
    steamUserDataRoot: args.steamUserDataRoot,
    steamUserId: args.steamUserId,
    backupRootPath: args.backupRootPath,
    stagingRootPath: args.stagingRootPath,
    forceRefresh: args.forceRefresh,
    apply: args.apply,
    confirmApply: args.confirmApply
  };

  if (args.gameAppIds) {
    workflowOptions.gameAppIds = args.gameAppIds;
  }

  if (args.selectedKinds) {
    workflowOptions.selectedKinds = args.selectedKinds;
  }

  return workflowOptions;
}