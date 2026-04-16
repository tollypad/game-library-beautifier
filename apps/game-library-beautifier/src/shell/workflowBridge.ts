import type { ArtworkKind } from "../core/types";

export const gameLibraryWorkflowChannel = "game-library:run-workflow";

export interface GameLibraryWorkflowRequest {
  libraryFoldersPath?: string;
  steamUserDataRoot: string;
  steamUserId: string;
  backupRootPath: string;
  stagingRootPath: string;
  cacheFilePath?: string;
  jsonOutputPath?: string;
  gameAppIds?: number[];
  selectedKinds?: ArtworkKind[];
  selectedCandidateIdsByAppId?: Record<string, Partial<Record<ArtworkKind, string>>>;
  forceRefresh?: boolean;
  apply?: boolean;
  confirmApply?: boolean;
}

export interface GameLibraryWorkflowReview {
  title: string;
  lines: string[];
}

export interface GameLibraryWorkflowCandidate {
  id: string;
  kind: ArtworkKind;
  width: number;
  height: number;
  mimeType: string;
  remoteUrl: string;
  rankingScore: number;
  rankingReasons: string[];
  authorName?: string;
  likes?: number;
  animated?: boolean;
  nsfw?: boolean;
}

export interface GameLibraryWorkflowGameResult {
  appId: number;
  title: string;
  review: GameLibraryWorkflowReview;
  selectedCandidates: GameLibraryWorkflowCandidate[];
  candidateOptionsByKind: Partial<Record<ArtworkKind, GameLibraryWorkflowCandidate[]>>;
  selectedCandidateIdsByKind: Partial<Record<ArtworkKind, string>>;
  metadataFailures: string[];
  replacementCount: number;
  hasPlannedBatch: boolean;
  hasStagedBatch: boolean;
  hasAppliedBatch: boolean;
}

export interface GameLibraryWorkflowResponse {
  summary: GameLibraryWorkflowReview;
  gameReviews: GameLibraryWorkflowReview[];
  gameResults: GameLibraryWorkflowGameResult[];
  processedGameCount: number;
  appliedGameCount: number;
  jsonOutputPath?: string;
}