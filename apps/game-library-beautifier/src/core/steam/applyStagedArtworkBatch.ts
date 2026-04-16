import { access, copyFile, mkdir } from "node:fs/promises";
import path from "node:path";

import type {
  AppliedArtworkBatch,
  AppliedArtworkOperation,
  RestoredArtworkBatch,
  StagedArtworkBatch,
  StagedArtworkDownload
} from "../types";

export interface ApplyStagedArtworkOptions {
  confirmApply: boolean;
}

export interface RestoreArtworkBackupOptions {
  confirmRestore: boolean;
}

export async function applyStagedArtworkBatch(
  batch: StagedArtworkBatch,
  options: ApplyStagedArtworkOptions
): Promise<AppliedArtworkBatch> {
  ensureConfirmed(options.confirmApply, "Artwork apply");

  const operations: AppliedArtworkOperation[] = [];
  for (const download of batch.downloads) {
    operations.push(await applySingleStagedArtwork(download));
  }

  return {
    game: batch.game,
    appliedAt: new Date().toISOString(),
    operations
  };
}

export async function restoreArtworkBackupBatch(
  batch: AppliedArtworkBatch,
  options: RestoreArtworkBackupOptions
): Promise<RestoredArtworkBatch> {
  ensureConfirmed(options.confirmRestore, "Artwork restore");

  for (const operation of batch.operations) {
    await restoreSingleArtworkOperation(operation);
  }

  return {
    game: batch.game,
    restoredAt: new Date().toISOString(),
    restoredOperationCount: batch.operations.length
  };
}

async function applySingleStagedArtwork(
  download: StagedArtworkDownload
): Promise<AppliedArtworkOperation> {
  const stagedFilePath = validateAbsoluteFilePath(download.stagedFilePath, "Staged artwork file");
  const targetPath = validateAbsoluteFilePath(download.operation.targetPath, "Artwork target");
  const backupPath = validateAbsoluteFilePath(download.operation.backupPath, "Artwork backup");

  assertConsistentArtworkFileNames(stagedFilePath, targetPath, backupPath);
  await ensureFileExists(stagedFilePath, "Staged artwork file");

  const previousTargetExisted = await pathExists(targetPath);
  await mkdir(path.dirname(targetPath), { recursive: true });
  await mkdir(path.dirname(backupPath), { recursive: true });

  if (previousTargetExisted) {
    if (await pathExists(backupPath)) {
      throw new Error("Artwork backup path already exists. Refusing to overwrite the original backup.");
    }

    await copyFile(targetPath, backupPath);
  }

  await copyFile(stagedFilePath, targetPath);

  return {
    download,
    previousTargetExisted
  };
}

async function restoreSingleArtworkOperation(operation: AppliedArtworkOperation): Promise<void> {
  const targetPath = validateAbsoluteFilePath(operation.download.operation.targetPath, "Artwork target");
  const backupPath = validateAbsoluteFilePath(operation.download.operation.backupPath, "Artwork backup");
  const stagedFilePath = validateAbsoluteFilePath(
    operation.download.stagedFilePath,
    "Staged artwork file"
  );

  assertConsistentArtworkFileNames(stagedFilePath, targetPath, backupPath);

  if (operation.previousTargetExisted) {
    await ensureFileExists(backupPath, "Artwork backup");
    await mkdir(path.dirname(targetPath), { recursive: true });
    await copyFile(backupPath, targetPath);
    return;
  }

  if (await pathExists(targetPath)) {
    const { rm } = await import("node:fs/promises");
    await rm(targetPath);
  }
}

async function ensureFileExists(filePath: string, label: string): Promise<void> {
  if (!(await pathExists(filePath))) {
    throw new Error(`${label} does not exist.`);
  }
}

async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function ensureConfirmed(value: boolean, label: string): void {
  if (!value) {
    throw new Error(`${label} requires explicit confirmation.`);
  }
}

function assertConsistentArtworkFileNames(
  stagedFilePath: string,
  targetPath: string,
  backupPath: string
): void {
  const stagedFileName = path.basename(stagedFilePath);
  const targetFileName = path.basename(targetPath);
  const backupFileName = path.basename(backupPath);

  if (stagedFileName !== targetFileName || stagedFileName !== backupFileName) {
    throw new Error("Artwork apply paths must reference the same file name.");
  }
}

function validateAbsoluteFilePath(inputPath: string, label: string): string {
  const normalizedPath = path.resolve(inputPath);
  if (!path.isAbsolute(normalizedPath)) {
    throw new Error(`${label} must be an absolute path.`);
  }

  return normalizedPath;
}