import type { ExportableSummary } from "@top10/shared-types";

import type {
  AppliedArtworkBatch,
  ArtworkKind,
  CandidateRankingPreference,
  MetadataCandidateCollection,
  MetadataLookupFailure,
  PlannedArtworkBatch,
  RankedMetadataCandidate,
  StagedArtworkBatch,
  SteamInstalledGame
} from "../types";
import { artworkKinds as defaultArtworkKinds } from "../types";
import type { MetadataCandidateLookupService } from "../metadata/fetchSteamGridDbCandidates";
import { resolveSteamGridArtworkForGames } from "../metadata/resolveSteamGridArtwork";
import { rankArtworkCandidates } from "../matching/rankArtworkCandidates";
import {
  scanDefaultSteamInstallation,
  scanSteamInstallationFromLibraryFolders,
  type SteamScanResult
} from "./scanInstalledSteamGames";
import { planArtworkFileOperations } from "./planArtworkFileOperations";
import { stageArtworkDownloads, type StageArtworkDownloadsOptions } from "./stageArtworkDownloads";
import { applyStagedArtworkBatch } from "./applyStagedArtworkBatch";

export interface RankedMetadataCandidateCollection {
  grid: RankedMetadataCandidate[];
  hero: RankedMetadataCandidate[];
  logo: RankedMetadataCandidate[];
  icon: RankedMetadataCandidate[];
}

export interface SteamGameArtworkWorkflowResult {
  game: SteamInstalledGame;
  metadataFailures: MetadataLookupFailure[];
  rankedCandidates: RankedMetadataCandidateCollection;
  selectedCandidates: RankedMetadataCandidate[];
  reviewSummary: ExportableSummary;
  plannedBatch?: PlannedArtworkBatch;
  stagedBatch?: StagedArtworkBatch;
  appliedBatch?: AppliedArtworkBatch;
}

export interface SteamArtworkWorkflowResult {
  scanResult: SteamScanResult;
  processedGames: SteamInstalledGame[];
  gameResults: SteamGameArtworkWorkflowResult[];
  summary: ExportableSummary;
}

export interface SteamArtworkWorkflowOptions extends StageArtworkDownloadsOptions {
  metadataService: MetadataCandidateLookupService;
  steamUserDataRoot: string;
  steamUserId: string;
  backupRootPath: string;
  stagingRootPath: string;
  selectedKinds?: ArtworkKind[];
  selectedCandidateIdsByGame?: Partial<Record<number, Partial<Record<ArtworkKind, string>>>>;
  gameAppIds?: number[];
  preferencesByKind?: Partial<Record<ArtworkKind, CandidateRankingPreference>>;
  forceRefresh?: boolean;
  apply?: boolean;
  confirmApply?: boolean;
}

export async function runSteamArtworkWorkflow(
  scanResult: SteamScanResult,
  options: SteamArtworkWorkflowOptions
): Promise<SteamArtworkWorkflowResult> {
  const processedGames = filterGames(scanResult.games, options.gameAppIds);
  const selectedKinds = normalizeArtworkKinds(options.selectedKinds);
  const artworkResolutions = await resolveSteamGridArtworkForGames(
    processedGames,
    options.metadataService,
    buildResolveOptions(selectedKinds, options.forceRefresh)
  );

  const gameResults: SteamGameArtworkWorkflowResult[] = [];

  for (const resolution of artworkResolutions) {
    const rankedCandidates = rankCandidatesForKinds(
      resolution.candidates,
      selectedKinds,
      options.preferencesByKind
    );
    const selectedCandidates = chooseSelectedCandidates(
      rankedCandidates,
      selectedKinds,
      options.selectedCandidateIdsByGame?.[resolution.game.appId]
    );

    const gameResult: SteamGameArtworkWorkflowResult = {
      game: resolution.game,
      metadataFailures: resolution.failures,
      rankedCandidates,
      selectedCandidates,
      reviewSummary: buildGameReviewSummary(resolution.game, selectedCandidates, resolution.failures)
    };

    if (selectedCandidates.length > 0) {
      const plannedBatch = planArtworkFileOperations(
        resolution.game,
        options.steamUserDataRoot,
        options.steamUserId,
        selectedCandidates,
        {
          backupRootPath: options.backupRootPath
        }
      );
      const stagedBatch = await stageArtworkDownloads(plannedBatch, options.stagingRootPath, {
        ...buildStageOptions(options)
      });

      gameResult.plannedBatch = plannedBatch;
      gameResult.stagedBatch = stagedBatch;

      if (options.apply) {
        gameResult.appliedBatch = await applyStagedArtworkBatch(stagedBatch, {
          confirmApply: options.confirmApply === true
        });
      }
    }

    gameResults.push(gameResult);
  }

  return {
    scanResult,
    processedGames,
    gameResults,
    summary: buildWorkflowSummary(scanResult, processedGames, gameResults)
  };
}

export async function runSteamArtworkWorkflowFromLibraryFolders(
  libraryFoldersPath: string,
  options: SteamArtworkWorkflowOptions
): Promise<SteamArtworkWorkflowResult> {
  const scanResult = await scanSteamInstallationFromLibraryFolders(libraryFoldersPath);
  return runSteamArtworkWorkflow(scanResult, options);
}

export async function runSteamArtworkWorkflowFromDefaultInstallation(
  options: SteamArtworkWorkflowOptions & {
    homeDirectory?: string;
    platform?: NodeJS.Platform;
  }
): Promise<SteamArtworkWorkflowResult | null> {
  const scanResult = await scanDefaultSteamInstallation(
    buildDefaultScanOptions(options.homeDirectory, options.platform)
  );

  if (!scanResult) {
    return null;
  }

  return runSteamArtworkWorkflow(scanResult, options);
}

function filterGames(games: SteamInstalledGame[], gameAppIds: number[] | undefined): SteamInstalledGame[] {
  if (!gameAppIds || gameAppIds.length === 0) {
    return games;
  }

  const allowedAppIds = new Set(gameAppIds);
  return games.filter((game) => allowedAppIds.has(game.appId));
}

function normalizeArtworkKinds(kinds: ArtworkKind[] | undefined): ArtworkKind[] {
  const sourceKinds = kinds && kinds.length > 0 ? kinds : defaultArtworkKinds;
  return [...new Set(sourceKinds)];
}

function buildResolveOptions(
  kinds: ArtworkKind[],
  forceRefresh: boolean | undefined
): { kinds: ArtworkKind[]; forceRefresh?: boolean } {
  if (typeof forceRefresh === "boolean") {
    return {
      kinds,
      forceRefresh
    };
  }

  return { kinds };
}

function buildStageOptions(options: SteamArtworkWorkflowOptions): StageArtworkDownloadsOptions {
  const stageOptions: StageArtworkDownloadsOptions = {};

  if (options.fetchImplementation) {
    stageOptions.fetchImplementation = options.fetchImplementation;
  }

  if (typeof options.requestTimeoutMs === "number") {
    stageOptions.requestTimeoutMs = options.requestTimeoutMs;
  }

  if (typeof options.maxDownloadBytes === "number") {
    stageOptions.maxDownloadBytes = options.maxDownloadBytes;
  }

  return stageOptions;
}

function buildDefaultScanOptions(
  homeDirectory: string | undefined,
  platform: NodeJS.Platform | undefined
): { homeDirectory?: string; platform?: NodeJS.Platform } {
  const scanOptions: { homeDirectory?: string; platform?: NodeJS.Platform } = {};

  if (typeof homeDirectory === "string") {
    scanOptions.homeDirectory = homeDirectory;
  }

  if (typeof platform === "string") {
    scanOptions.platform = platform;
  }

  return scanOptions;
}

function rankCandidatesForKinds(
  candidates: MetadataCandidateCollection,
  selectedKinds: ArtworkKind[],
  preferencesByKind: Partial<Record<ArtworkKind, CandidateRankingPreference>> | undefined
): RankedMetadataCandidateCollection {
  const rankedCandidates = buildEmptyRankedCandidateCollection();

  for (const kind of selectedKinds) {
    rankedCandidates[kind] = rankArtworkCandidates(
      candidates[kind],
      preferencesByKind?.[kind] ?? {}
    );
  }

  return rankedCandidates;
}

function chooseSelectedCandidates(
  rankedCandidates: RankedMetadataCandidateCollection,
  selectedKinds: ArtworkKind[],
  selectedCandidateIdsByKind: Partial<Record<ArtworkKind, string>> | undefined
): RankedMetadataCandidate[] {
  return selectedKinds
    .map((kind) => {
      const overrideCandidateId = selectedCandidateIdsByKind?.[kind];
      if (overrideCandidateId) {
        const overrideCandidate = rankedCandidates[kind].find(
          (candidate) => candidate.id === overrideCandidateId
        );
        if (overrideCandidate) {
          return overrideCandidate;
        }
      }

      return rankedCandidates[kind][0];
    })
    .filter((candidate): candidate is RankedMetadataCandidate => candidate !== undefined);
}

function buildEmptyRankedCandidateCollection(): RankedMetadataCandidateCollection {
  return {
    grid: [],
    hero: [],
    logo: [],
    icon: []
  };
}

function buildGameReviewSummary(
  game: SteamInstalledGame,
  selectedCandidates: RankedMetadataCandidate[],
  failures: MetadataLookupFailure[]
): ExportableSummary {
  return {
    title: `${game.title} artwork review`,
    lines: [
      `Selected replacements: ${selectedCandidates.length}`,
      `Metadata lookup failures: ${failures.length}`,
      ...selectedCandidates.map(
        (candidate) =>
          `${candidate.kind}: ${candidate.width}x${candidate.height} (${candidate.mimeType}) score ${candidate.rankingScore}`
      ),
      ...failures.map((failure) => `Lookup failure (${failure.kind}): ${failure.message}`)
    ]
  };
}

function buildWorkflowSummary(
  scanResult: SteamScanResult,
  processedGames: SteamInstalledGame[],
  gameResults: SteamGameArtworkWorkflowResult[]
): ExportableSummary {
  const totalSelectedReplacements = gameResults.reduce(
    (count, result) => count + result.selectedCandidates.length,
    0
  );
  const totalFailures = gameResults.reduce(
    (count, result) => count + result.metadataFailures.length,
    0
  );
  const appliedGames = gameResults.filter((result) => result.appliedBatch).length;

  return {
    title: "Steam artwork workflow summary",
    lines: [
      `Games scanned: ${scanResult.games.length}`,
      `Games processed: ${processedGames.length}`,
      `Selected replacements: ${totalSelectedReplacements}`,
      `Games applied: ${appliedGames}`,
      `Metadata lookup failures: ${totalFailures}`,
      ...gameResults.slice(0, 5).map(
        (result) => `${result.game.title}: ${result.selectedCandidates.length} replacement(s)`
      )
    ]
  };
}