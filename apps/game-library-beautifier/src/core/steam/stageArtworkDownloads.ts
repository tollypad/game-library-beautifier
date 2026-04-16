import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import type { PlannedArtworkBatch, PlannedArtworkFileOperation, StagedArtworkBatch, StagedArtworkDownload } from "../types";
import { determineArtworkFileExtension } from "./planArtworkFileOperations";

const defaultDownloadTimeoutMs = 15_000;
const defaultMaxDownloadBytes = 15 * 1024 * 1024;

export interface StageArtworkDownloadsOptions {
  fetchImplementation?: typeof fetch;
  requestTimeoutMs?: number;
  maxDownloadBytes?: number;
}

export async function stageArtworkDownloads(
  batch: PlannedArtworkBatch,
  stagingRootPath: string,
  options: StageArtworkDownloadsOptions = {}
): Promise<StagedArtworkBatch> {
  const validatedStagingRootPath = validateAbsoluteDirectoryPath(stagingRootPath, "Staging root");
  const stagingDirectoryPath = buildArtworkStagingDirectoryPath(validatedStagingRootPath, batch.game.appId);
  const fetchImplementation = options.fetchImplementation ?? fetch;
  const requestTimeoutMs = options.requestTimeoutMs ?? defaultDownloadTimeoutMs;
  const maxDownloadBytes = options.maxDownloadBytes ?? defaultMaxDownloadBytes;

  await mkdir(stagingDirectoryPath, { recursive: true });

  const downloads: StagedArtworkDownload[] = [];
  for (const operation of batch.operations) {
    downloads.push(
      await stageArtworkDownload(operation, stagingDirectoryPath, {
        fetchImplementation,
        requestTimeoutMs,
        maxDownloadBytes
      })
    );
  }

  return {
    game: batch.game,
    stagingDirectoryPath,
    downloads
  };
}

export async function stageArtworkDownload(
  operation: PlannedArtworkFileOperation,
  stagingDirectoryPath: string,
  options: Required<StageArtworkDownloadsOptions>
): Promise<StagedArtworkDownload> {
  const validatedStagingDirectoryPath = validateAbsoluteDirectoryPath(
    stagingDirectoryPath,
    "Staging directory"
  );
  const sourceUrl = validateArtworkSourceUrl(operation.sourceUrl);
  const response = await options.fetchImplementation(sourceUrl, {
    method: "GET",
    headers: new Headers({
      Accept: "image/png,image/jpeg,image/webp,image/gif"
    }),
    signal: AbortSignal.timeout(options.requestTimeoutMs)
  });

  if (!response.ok) {
    throw new Error(`Artwork download failed with status ${response.status}.`);
  }

  const contentLengthHeader = response.headers.get("content-length");
  const announcedContentLength = parseContentLength(contentLengthHeader);
  if (announcedContentLength !== null && announcedContentLength > options.maxDownloadBytes) {
    throw new Error(`Artwork download exceeds the maximum size of ${options.maxDownloadBytes} bytes.`);
  }

  const contentType = normalizeContentType(response.headers.get("content-type"));
  if (contentType) {
    const responseExtension = determineArtworkFileExtension(contentType);
    if (responseExtension !== operation.fileExtension) {
      throw new Error(
        `Artwork content type mismatch: expected ${operation.fileExtension}, received ${responseExtension}.`
      );
    }
  }

  const body = Buffer.from(await response.arrayBuffer());
  if (body.byteLength > options.maxDownloadBytes) {
    throw new Error(`Artwork download exceeds the maximum size of ${options.maxDownloadBytes} bytes.`);
  }

  const stagedFilePath = buildStagedArtworkFilePath(validatedStagingDirectoryPath, operation.targetPath);
  await writeFile(stagedFilePath, body);

  return {
    operation,
    stagedFilePath,
    contentType,
    bytesWritten: body.byteLength
  };
}

export function buildArtworkStagingDirectoryPath(stagingRootPath: string, appId: number): string {
  const validatedStagingRootPath = validateAbsoluteDirectoryPath(stagingRootPath, "Staging root");
  const stagingDirectoryPath = path.resolve(validatedStagingRootPath, String(appId));

  assertPathInsideRoot(validatedStagingRootPath, stagingDirectoryPath, "Staging directory");
  return stagingDirectoryPath;
}

export function buildStagedArtworkFilePath(stagingDirectoryPath: string, targetPath: string): string {
  const validatedStagingDirectoryPath = validateAbsoluteDirectoryPath(
    stagingDirectoryPath,
    "Staging directory"
  );
  const safeFileName = path.basename(targetPath);
  const stagedFilePath = path.resolve(validatedStagingDirectoryPath, safeFileName);

  assertPathInsideRoot(validatedStagingDirectoryPath, stagedFilePath, "Staged artwork file");
  return stagedFilePath;
}

export function validateArtworkSourceUrl(sourceUrl: string): URL {
  const parsedUrl = new URL(sourceUrl);
  if (parsedUrl.protocol !== "https:") {
    throw new Error("Artwork source URLs must use HTTPS.");
  }

  return parsedUrl;
}

function normalizeContentType(contentTypeHeader: string | null): string | null {
  if (!contentTypeHeader) {
    return null;
  }

  const normalizedContentType = contentTypeHeader.split(";", 1)[0]?.trim().toLowerCase() ?? null;
  if (!normalizedContentType) {
    return null;
  }

  if (!normalizedContentType.startsWith("image/")) {
    throw new Error(`Artwork response content type must be an image, received ${normalizedContentType}.`);
  }

  return normalizedContentType;
}

function parseContentLength(contentLengthHeader: string | null): number | null {
  if (!contentLengthHeader) {
    return null;
  }

  const parsedLength = Number.parseInt(contentLengthHeader, 10);
  if (!Number.isFinite(parsedLength) || parsedLength < 0) {
    throw new Error(`Invalid content-length header: ${contentLengthHeader}`);
  }

  return parsedLength;
}

function validateAbsoluteDirectoryPath(inputPath: string, label: string): string {
  const normalizedPath = path.resolve(inputPath);

  if (!path.isAbsolute(normalizedPath)) {
    throw new Error(`${label} must be an absolute path.`);
  }

  return normalizedPath;
}

function assertPathInsideRoot(rootPath: string, targetPath: string, label: string): void {
  const relativePath = path.relative(rootPath, targetPath);
  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    throw new Error(`${label} must remain inside its root directory.`);
  }
}