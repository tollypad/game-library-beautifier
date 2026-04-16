import path from "node:path";

import type {
  ArtworkKind,
  MetadataCandidate,
  PlannedArtworkBatch,
  PlannedArtworkFileOperation,
  SteamInstalledGame
} from "../types";
import { buildSteamUserGridPath } from "./scanSteamLibraries";

const safeFileExtensionPattern = /^[a-z0-9]+$/i;
const steamUserIdPattern = /^\d+$/;

export interface PlanArtworkFileOperationsOptions {
  backupRootPath: string;
}

export function planArtworkFileOperations(
  game: SteamInstalledGame,
  steamUserDataRoot: string,
  steamUserId: string,
  selectedCandidates: MetadataCandidate[],
  options: PlanArtworkFileOperationsOptions
): PlannedArtworkBatch {
  const validatedUserId = validateSteamUserId(steamUserId);
  const gridDirectoryPath = buildSteamGridPathForUser(steamUserDataRoot, validatedUserId);
  const backupDirectoryPath = buildBackupDirectoryPath(options.backupRootPath, validatedUserId, game.appId);
  const operations = selectedCandidates.map((candidate) =>
    buildArtworkFileOperation(candidate, gridDirectoryPath, backupDirectoryPath)
  );

  return {
    game,
    gridDirectoryPath,
    backupDirectoryPath,
    operations
  };
}

export function buildSteamGridPathForUser(steamUserDataRoot: string, steamUserId: string): string {
  const validatedUserId = validateSteamUserId(steamUserId);
  const normalizedRoot = validateAbsoluteDirectoryPath(steamUserDataRoot, "Steam userdata root");
  const gridDirectoryPath = path.resolve(buildSteamUserGridPath(normalizedRoot, validatedUserId));

  assertPathInsideRoot(normalizedRoot, gridDirectoryPath, "Steam grid directory");
  return gridDirectoryPath;
}

export function buildArtworkFileOperation(
  candidate: MetadataCandidate,
  gridDirectoryPath: string,
  backupDirectoryPath: string
): PlannedArtworkFileOperation {
  const validatedGridDirectoryPath = validateAbsoluteDirectoryPath(
    gridDirectoryPath,
    "Steam grid directory"
  );
  const validatedBackupDirectoryPath = validateAbsoluteDirectoryPath(
    backupDirectoryPath,
    "Backup directory"
  );
  const fileExtension = determineArtworkFileExtension(candidate.mimeType);
  const fileName = buildSteamArtworkFileName(candidate.appId, candidate.kind, fileExtension);
  const targetPath = path.resolve(validatedGridDirectoryPath, fileName);
  const backupPath = path.resolve(validatedBackupDirectoryPath, fileName);

  assertPathInsideRoot(validatedGridDirectoryPath, targetPath, "Steam artwork target");
  assertPathInsideRoot(validatedBackupDirectoryPath, backupPath, "Steam artwork backup");

  return {
    appId: candidate.appId,
    kind: candidate.kind,
    sourceUrl: candidate.remoteUrl,
    targetPath,
    backupPath,
    fileExtension
  };
}

export function buildSteamArtworkFileName(
  appId: number,
  kind: ArtworkKind,
  fileExtension: string
): string {
  const normalizedExtension = normalizeFileExtension(fileExtension);
  const fileNameByKind: Record<ArtworkKind, string> = {
    grid: `${appId}p.${normalizedExtension}`,
    hero: `${appId}_hero.${normalizedExtension}`,
    logo: `${appId}_logo.${normalizedExtension}`,
    icon: `${appId}_icon.${normalizedExtension}`
  };

  return fileNameByKind[kind];
}

export function determineArtworkFileExtension(mimeType: string): string {
  const normalizedMimeType = mimeType.trim().toLowerCase();

  if (normalizedMimeType === "image/png") {
    return "png";
  }

  if (normalizedMimeType === "image/jpeg" || normalizedMimeType === "image/jpg") {
    return "jpg";
  }

  if (normalizedMimeType === "image/webp") {
    return "webp";
  }

  if (normalizedMimeType === "image/gif") {
    return "gif";
  }

  throw new Error(`Unsupported artwork mime type: ${mimeType}`);
}

export function validateSteamUserId(steamUserId: string): string {
  const normalizedUserId = steamUserId.trim();
  if (!steamUserIdPattern.test(normalizedUserId)) {
    throw new Error("Steam user id must contain digits only.");
  }

  return normalizedUserId;
}

function buildBackupDirectoryPath(backupRootPath: string, steamUserId: string, appId: number): string {
  const validatedBackupRootPath = validateAbsoluteDirectoryPath(backupRootPath, "Backup root");
  const backupDirectoryPath = path.resolve(validatedBackupRootPath, steamUserId, String(appId));

  assertPathInsideRoot(validatedBackupRootPath, backupDirectoryPath, "Backup directory");
  return backupDirectoryPath;
}

function validateAbsoluteDirectoryPath(inputPath: string, label: string): string {
  const normalizedPath = path.resolve(inputPath);

  if (!path.isAbsolute(normalizedPath)) {
    throw new Error(`${label} must be an absolute path.`);
  }

  return normalizedPath;
}

function normalizeFileExtension(fileExtension: string): string {
  const normalizedExtension = fileExtension.replace(/^\./, "").trim().toLowerCase();
  if (!safeFileExtensionPattern.test(normalizedExtension)) {
    throw new Error(`Invalid file extension: ${fileExtension}`);
  }

  return normalizedExtension;
}

function assertPathInsideRoot(rootPath: string, targetPath: string, label: string): void {
  const relativePath = path.relative(rootPath, targetPath);
  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    throw new Error(`${label} must remain inside its root directory.`);
  }
}