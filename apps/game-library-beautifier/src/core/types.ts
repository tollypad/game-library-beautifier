export const artworkKinds = ["grid", "hero", "logo", "icon"] as const;

export type ArtworkKind = (typeof artworkKinds)[number];

export interface SteamLibraryLocation {
  rootPath: string;
  manifestFileNames: string[];
}

export interface SteamAppManifestRef {
  appId: number;
  fileName: string;
  manifestPath: string;
}

export interface SteamInstalledGame {
  appId: number;
  title: string;
  libraryPath: string;
  installDirectory?: string;
}

export interface MetadataCandidate {
  id: string;
  appId: number;
  kind: ArtworkKind;
  remoteUrl: string;
  width: number;
  height: number;
  mimeType: string;
  authorName?: string;
  likes?: number;
  animated?: boolean;
  nsfw?: boolean;
}

export interface MetadataLookupFailure {
  kind: ArtworkKind;
  provider: "steamgriddb";
  message: string;
}

export interface MetadataCandidateCollection {
  grid: MetadataCandidate[];
  hero: MetadataCandidate[];
  logo: MetadataCandidate[];
  icon: MetadataCandidate[];
}

export interface SteamGameArtworkResolution {
  game: SteamInstalledGame;
  candidates: MetadataCandidateCollection;
  failures: MetadataLookupFailure[];
}

export interface PlannedArtworkFileOperation {
  appId: number;
  kind: ArtworkKind;
  sourceUrl: string;
  targetPath: string;
  backupPath: string;
  fileExtension: string;
}

export interface PlannedArtworkBatch {
  game: SteamInstalledGame;
  gridDirectoryPath: string;
  backupDirectoryPath: string;
  operations: PlannedArtworkFileOperation[];
}

export interface StagedArtworkDownload {
  operation: PlannedArtworkFileOperation;
  stagedFilePath: string;
  contentType: string | null;
  bytesWritten: number;
}

export interface StagedArtworkBatch {
  game: SteamInstalledGame;
  stagingDirectoryPath: string;
  downloads: StagedArtworkDownload[];
}

export interface AppliedArtworkOperation {
  download: StagedArtworkDownload;
  previousTargetExisted: boolean;
}

export interface AppliedArtworkBatch {
  game: SteamInstalledGame;
  appliedAt: string;
  operations: AppliedArtworkOperation[];
}

export interface RestoredArtworkBatch {
  game: SteamInstalledGame;
  restoredAt: string;
  restoredOperationCount: number;
}

export interface CandidateRankingPreference {
  preferredMinWidth?: number;
  preferredMinHeight?: number;
  allowAnimated?: boolean;
  allowNsfw?: boolean;
}

export interface RankedMetadataCandidate extends MetadataCandidate {
  rankingScore: number;
  rankingReasons: string[];
}

export interface ComparisonSnapshot {
  generatedAt: string;
  gameTitle: string;
  beforeArtworkCount: number;
  replacementArtworkCount: number;
  summaryLines: string[];
}
