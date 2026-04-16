import path from "node:path";

import { ipcMain } from "electron";

import { JsonFileStorageAdapter } from "@top10/shared-storage";

import { artworkKinds, type MetadataCandidate } from "../core/types";
import { validateSteamUserId } from "../core/steam/planArtworkFileOperations";
import { StorageBackedSteamGridDbCache } from "../core/metadata/steamGridDbCache";
import {
  readSteamGridDbApiKeyFromEnv,
  SteamGridDbCandidateService
} from "../core/metadata/fetchSteamGridDbCandidates";
import {
  runSteamArtworkWorkflowFromDefaultInstallation,
  runSteamArtworkWorkflowFromLibraryFolders,
  type SteamArtworkWorkflowResult
} from "../core/steam/runSteamArtworkWorkflow";
import { writeWorkflowJsonOutput } from "../cli/writeWorkflowJsonOutput";
import {
  gameLibraryWorkflowChannel,
  type GameLibraryWorkflowCandidate,
  type GameLibraryWorkflowGameResult,
  type GameLibraryWorkflowRequest,
  type GameLibraryWorkflowResponse
} from "../shell/workflowBridge";
import { createGameLibrarySettingsStore } from "./settingsStore";

let workflowHandlersRegistered = false;

export function registerGameLibraryWorkflowHandlers(): void {
  if (workflowHandlersRegistered) {
    return;
  }

  ipcMain.handle(gameLibraryWorkflowChannel, async (_event, request: GameLibraryWorkflowRequest) => {
    return runGameLibraryWorkflowRequest(request);
  });

  workflowHandlersRegistered = true;
}

export async function runGameLibraryWorkflowRequest(
  request: GameLibraryWorkflowRequest
): Promise<GameLibraryWorkflowResponse> {
  const normalizedRequest = normalizeWorkflowRequest(request);
  const apiKey = readSteamGridDbApiKeyFromEnv() ?? (await createGameLibrarySettingsStore().readApiKey());
  if (!apiKey) {
    throw new Error("SteamGridDB API key must be configured through settings or STEAMGRIDDB_API_KEY.");
  }

  const cacheStorage = new JsonFileStorageAdapter<MetadataCandidate[]>(normalizedRequest.cacheFilePath);
  const metadataService = new SteamGridDbCandidateService({
    apiKey,
    cache: new StorageBackedSteamGridDbCache(cacheStorage)
  });

  const workflowOptions = buildWorkflowOptions(normalizedRequest, metadataService);
  const workflowResult = normalizedRequest.libraryFoldersPath
    ? await runSteamArtworkWorkflowFromLibraryFolders(normalizedRequest.libraryFoldersPath, workflowOptions)
    : await runSteamArtworkWorkflowFromDefaultInstallation(workflowOptions);

  if (!workflowResult) {
    throw new Error("No Steam libraryfolders.vdf file was found for the current platform.");
  }

  return buildWorkflowResponse(workflowResult, normalizedRequest.jsonOutputPath);
}

function normalizeWorkflowRequest(request: GameLibraryWorkflowRequest) {
  const steamUserDataRoot = requireTrimmedString(request.steamUserDataRoot, "Steam userdata root");
  const steamUserId = validateSteamUserId(request.steamUserId);
  const backupRootPath = requireTrimmedString(request.backupRootPath, "Backup root");
  const stagingRootPath = requireTrimmedString(request.stagingRootPath, "Staging root");
  const apply = request.apply === true;
  const confirmApply = request.confirmApply === true;

  if (apply && !confirmApply) {
    throw new Error("Applying artwork requires explicit confirmation.");
  }

  const normalizedRequest: {
    libraryFoldersPath?: string;
    steamUserDataRoot: string;
    steamUserId: string;
    backupRootPath: string;
    stagingRootPath: string;
    cacheFilePath: string;
    jsonOutputPath?: string;
    gameAppIds?: number[];
    selectedKinds?: typeof artworkKinds[number][];
    selectedCandidateIdsByGame?: Partial<Record<number, Partial<Record<typeof artworkKinds[number], string>>>>;
    forceRefresh: boolean;
    apply: boolean;
    confirmApply: boolean;
  } = {
    steamUserDataRoot,
    steamUserId,
    backupRootPath,
    stagingRootPath,
    cacheFilePath: request.cacheFilePath?.trim() || path.join(stagingRootPath, "steamgriddb-cache.json"),
    forceRefresh: request.forceRefresh === true,
    apply,
    confirmApply
  };

  const libraryFoldersPath = request.libraryFoldersPath?.trim();
  if (libraryFoldersPath) {
    normalizedRequest.libraryFoldersPath = libraryFoldersPath;
  }

  const jsonOutputPath = request.jsonOutputPath?.trim();
  if (jsonOutputPath) {
    normalizedRequest.jsonOutputPath = jsonOutputPath;
  }

  if (request.gameAppIds && request.gameAppIds.length > 0) {
    const filteredAppIds = request.gameAppIds.filter((appId) => Number.isInteger(appId) && appId > 0);
    if (filteredAppIds.length === 0) {
      throw new Error("At least one valid Steam app id is required when filtering games.");
    }

    normalizedRequest.gameAppIds = [...new Set(filteredAppIds)];
  }

  if (request.selectedKinds && request.selectedKinds.length > 0) {
    const invalidKind = request.selectedKinds.find((kind) => !artworkKinds.includes(kind));
    if (invalidKind) {
      throw new Error(`Unsupported artwork kind: ${invalidKind}`);
    }

    normalizedRequest.selectedKinds = [...new Set(request.selectedKinds)];
  }

  if (request.selectedCandidateIdsByAppId) {
    normalizedRequest.selectedCandidateIdsByGame = normalizeSelectedCandidateIds(
      request.selectedCandidateIdsByAppId
    );
  }

  return normalizedRequest;
}

function buildWorkflowOptions(
  request: ReturnType<typeof normalizeWorkflowRequest>,
  metadataService: SteamGridDbCandidateService
): Parameters<typeof runSteamArtworkWorkflowFromLibraryFolders>[1] {
  const workflowOptions: Parameters<typeof runSteamArtworkWorkflowFromLibraryFolders>[1] = {
    metadataService,
    steamUserDataRoot: request.steamUserDataRoot,
    steamUserId: request.steamUserId,
    backupRootPath: request.backupRootPath,
    stagingRootPath: request.stagingRootPath,
    forceRefresh: request.forceRefresh,
    apply: request.apply,
    confirmApply: request.confirmApply
  };

  if (request.gameAppIds) {
    workflowOptions.gameAppIds = request.gameAppIds;
  }

  if (request.selectedKinds) {
    workflowOptions.selectedKinds = request.selectedKinds;
  }

  if (request.selectedCandidateIdsByGame) {
    workflowOptions.selectedCandidateIdsByGame = request.selectedCandidateIdsByGame;
  }

  return workflowOptions;
}

function requireTrimmedString(value: string, label: string): string {
  const normalizedValue = value.trim();
  if (!normalizedValue) {
    throw new Error(`${label} is required.`);
  }

  return normalizedValue;
}

async function buildWorkflowResponse(
  workflowResult: SteamArtworkWorkflowResult,
  jsonOutputPath: string | undefined
): Promise<GameLibraryWorkflowResponse> {
  const gameResults = workflowResult.gameResults.map((gameResult) => buildGameResult(gameResult));
  const response: GameLibraryWorkflowResponse = {
    summary: workflowResult.summary,
    gameReviews: workflowResult.gameResults.map((gameResult) => gameResult.reviewSummary),
    gameResults,
    processedGameCount: workflowResult.processedGames.length,
    appliedGameCount: workflowResult.gameResults.filter((gameResult) => gameResult.appliedBatch).length
  };

  if (jsonOutputPath) {
    response.jsonOutputPath = await writeWorkflowJsonOutput(jsonOutputPath, workflowResult);
  }

  return response;
}

function buildGameResult(
  gameResult: SteamArtworkWorkflowResult["gameResults"][number]
): GameLibraryWorkflowGameResult {
  const selectedCandidateIdsByKind = buildSelectedCandidateIdsByKind(gameResult.selectedCandidates);
  return {
    appId: gameResult.game.appId,
    title: gameResult.game.title,
    review: gameResult.reviewSummary,
    selectedCandidates: gameResult.selectedCandidates.map((candidate) => buildCandidate(candidate)),
    candidateOptionsByKind: buildCandidateOptionsByKind(gameResult.rankedCandidates),
    selectedCandidateIdsByKind,
    metadataFailures: gameResult.metadataFailures.map(
      (failure) => `${failure.kind}: ${failure.message}`
    ),
    replacementCount: gameResult.selectedCandidates.length,
    hasPlannedBatch: Boolean(gameResult.plannedBatch),
    hasStagedBatch: Boolean(gameResult.stagedBatch),
    hasAppliedBatch: Boolean(gameResult.appliedBatch)
  };
}

function buildCandidate(
  candidate: SteamArtworkWorkflowResult["gameResults"][number]["selectedCandidates"][number]
): GameLibraryWorkflowCandidate {
  const responseCandidate: GameLibraryWorkflowCandidate = {
    id: candidate.id,
    kind: candidate.kind,
    width: candidate.width,
    height: candidate.height,
    mimeType: candidate.mimeType,
    remoteUrl: candidate.remoteUrl,
    rankingScore: candidate.rankingScore,
    rankingReasons: candidate.rankingReasons
  };

  if (candidate.authorName) {
    responseCandidate.authorName = candidate.authorName;
  }

  if (typeof candidate.likes === "number") {
    responseCandidate.likes = candidate.likes;
  }

  if (typeof candidate.animated === "boolean") {
    responseCandidate.animated = candidate.animated;
  }

  if (typeof candidate.nsfw === "boolean") {
    responseCandidate.nsfw = candidate.nsfw;
  }

  return responseCandidate;
}

function buildCandidateOptionsByKind(
  rankedCandidates: SteamArtworkWorkflowResult["gameResults"][number]["rankedCandidates"]
): Partial<Record<typeof artworkKinds[number], GameLibraryWorkflowCandidate[]>> {
  const candidateOptions: Partial<Record<typeof artworkKinds[number], GameLibraryWorkflowCandidate[]>> = {};

  for (const kind of artworkKinds) {
    const candidates = rankedCandidates[kind].slice(0, 5).map((candidate) => buildCandidate(candidate));
    if (candidates.length > 0) {
      candidateOptions[kind] = candidates;
    }
  }

  return candidateOptions;
}

function buildSelectedCandidateIdsByKind(
  candidates: SteamArtworkWorkflowResult["gameResults"][number]["selectedCandidates"]
): Partial<Record<typeof artworkKinds[number], string>> {
  const selectedCandidateIdsByKind: Partial<Record<typeof artworkKinds[number], string>> = {};

  for (const candidate of candidates) {
    selectedCandidateIdsByKind[candidate.kind] = candidate.id;
  }

  return selectedCandidateIdsByKind;
}

function normalizeSelectedCandidateIds(
  input: Record<string, Partial<Record<typeof artworkKinds[number], string>>>
): Partial<Record<number, Partial<Record<typeof artworkKinds[number], string>>>> {
  const normalized: Partial<Record<number, Partial<Record<typeof artworkKinds[number], string>>>> = {};

  for (const [appIdKey, selections] of Object.entries(input)) {
    const appId = Number.parseInt(appIdKey, 10);
    if (!Number.isInteger(appId) || appId <= 0 || !selections) {
      continue;
    }

    const normalizedSelections: Partial<Record<typeof artworkKinds[number], string>> = {};
    for (const kind of artworkKinds) {
      const candidateId = selections[kind]?.trim();
      if (candidateId) {
        normalizedSelections[kind] = candidateId;
      }
    }

    if (Object.keys(normalizedSelections).length > 0) {
      normalized[appId] = normalizedSelections;
    }
  }

  return normalized;
}