import type {
  ArtworkKind,
  MetadataCandidateCollection,
  MetadataLookupFailure,
  SteamGameArtworkResolution,
  SteamInstalledGame
} from "../types";
import { artworkKinds as defaultArtworkKinds } from "../types";
import type { SteamScanResult } from "../steam/scanInstalledSteamGames";
import type {
  LookupSteamGridDbCandidatesOptions,
  MetadataCandidateLookupService
} from "./fetchSteamGridDbCandidates";

export interface ResolveSteamGridArtworkOptions extends LookupSteamGridDbCandidatesOptions {
  kinds?: ArtworkKind[];
}

export interface SteamScanArtworkResult extends SteamScanResult {
  artworkResults: SteamGameArtworkResolution[];
}

export async function resolveSteamGridArtworkForGame(
  game: SteamInstalledGame,
  metadataService: MetadataCandidateLookupService,
  options: ResolveSteamGridArtworkOptions = {}
): Promise<SteamGameArtworkResolution> {
  const requestedKinds = normalizeArtworkKinds(options.kinds);
  const candidates = createEmptyCandidateCollection();
  const failures: MetadataLookupFailure[] = [];

  const lookupResults = await Promise.all(
    requestedKinds.map(async (kind) => {
      try {
        return {
          kind,
          candidates: await metadataService.getCandidates(
            game.appId,
            kind,
            buildLookupOptions(options)
          )
        };
      } catch (error: unknown) {
        return {
          kind,
          errorMessage: getErrorMessage(error)
        };
      }
    })
  );

  for (const result of lookupResults) {
    if ("candidates" in result) {
      candidates[result.kind] = result.candidates;
      continue;
    }

    failures.push({
      kind: result.kind,
      provider: "steamgriddb",
      message: result.errorMessage
    });
  }

  return {
    game,
    candidates,
    failures
  };
}

export async function resolveSteamGridArtworkForGames(
  games: SteamInstalledGame[],
  metadataService: MetadataCandidateLookupService,
  options: ResolveSteamGridArtworkOptions = {}
): Promise<SteamGameArtworkResolution[]> {
  const results: SteamGameArtworkResolution[] = [];

  for (const game of games) {
    results.push(await resolveSteamGridArtworkForGame(game, metadataService, options));
  }

  return results;
}

export async function enrichSteamScanWithArtwork(
  scanResult: SteamScanResult,
  metadataService: MetadataCandidateLookupService,
  options: ResolveSteamGridArtworkOptions = {}
): Promise<SteamScanArtworkResult> {
  return {
    ...scanResult,
    artworkResults: await resolveSteamGridArtworkForGames(scanResult.games, metadataService, options)
  };
}

function createEmptyCandidateCollection(): MetadataCandidateCollection {
  return {
    grid: [],
    hero: [],
    logo: [],
    icon: []
  };
}

function normalizeArtworkKinds(kinds: ArtworkKind[] | undefined): ArtworkKind[] {
  const sourceKinds = kinds && kinds.length > 0 ? kinds : defaultArtworkKinds;
  return [...new Set(sourceKinds)];
}

function buildLookupOptions(
  options: ResolveSteamGridArtworkOptions
): LookupSteamGridDbCandidatesOptions {
  if (typeof options.forceRefresh === "boolean") {
    return { forceRefresh: options.forceRefresh };
  }

  return {};
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown metadata lookup failure";
}