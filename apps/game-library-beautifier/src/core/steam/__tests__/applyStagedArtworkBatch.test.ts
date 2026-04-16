import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import type { PlannedArtworkFileOperation, StagedArtworkBatch, StagedArtworkDownload, SteamInstalledGame } from "../../types";
import { applyStagedArtworkBatch, restoreArtworkBackupBatch } from "../applyStagedArtworkBatch";

const tempDirectories: string[] = [];

async function createTempDirectory(): Promise<string> {
  const tempDirectory = await mkdtemp(path.join(os.tmpdir(), "top10-apply-"));
  tempDirectories.push(tempDirectory);
  return tempDirectory;
}

afterEach(async () => {
  await Promise.all(tempDirectories.splice(0).map((dirPath) => rm(dirPath, { recursive: true, force: true })));
});

const game: SteamInstalledGame = {
  appId: 570,
  title: "Dota 2",
  libraryPath: "/Steam"
};

async function createBatchFixture(options?: { withExistingTarget?: boolean; withExistingBackup?: boolean }) {
  const rootPath = await createTempDirectory();
  const targetDirectoryPath = path.join(rootPath, "userdata", "123", "config", "grid");
  const backupDirectoryPath = path.join(rootPath, "backups", "123", "570");
  const stagingDirectoryPath = path.join(rootPath, "staging", "570");
  const fileName = "570p.png";
  const targetPath = path.join(targetDirectoryPath, fileName);
  const backupPath = path.join(backupDirectoryPath, fileName);
  const stagedFilePath = path.join(stagingDirectoryPath, fileName);

  await Promise.all([
    rm(targetDirectoryPath, { recursive: true, force: true }),
    rm(backupDirectoryPath, { recursive: true, force: true }),
    rm(stagingDirectoryPath, { recursive: true, force: true })
  ]);

  await mkdir(stagingDirectoryPath, { recursive: true });
  await writeFile(stagedFilePath, Buffer.from("new-artwork"));

  if (options?.withExistingTarget) {
    await mkdir(targetDirectoryPath, { recursive: true });
    await writeFile(targetPath, Buffer.from("old-artwork"));
  }

  if (options?.withExistingBackup) {
    await mkdir(backupDirectoryPath, { recursive: true });
    await writeFile(backupPath, Buffer.from("existing-backup"));
  }

  const operation: PlannedArtworkFileOperation = {
    appId: 570,
    kind: "grid",
    sourceUrl: "https://example.com/grid.png",
    targetPath,
    backupPath,
    fileExtension: "png"
  };

  const download: StagedArtworkDownload = {
    operation,
    stagedFilePath,
    contentType: "image/png",
    bytesWritten: Buffer.byteLength("new-artwork")
  };

  const batch: StagedArtworkBatch = {
    game,
    stagingDirectoryPath,
    downloads: [download]
  };

  return { batch, targetPath, backupPath, stagedFilePath };
}

describe("applyStagedArtworkBatch", () => {
  it("backs up an existing target file and replaces it with the staged artwork", async () => {
    const { batch, targetPath, backupPath } = await createBatchFixture({ withExistingTarget: true });

    const result = await applyStagedArtworkBatch(batch, { confirmApply: true });

    await expect(readFile(targetPath, "utf8")).resolves.toBe("new-artwork");
    await expect(readFile(backupPath, "utf8")).resolves.toBe("old-artwork");
    expect(result.operations[0]?.previousTargetExisted).toBe(true);
  });

  it("refuses to apply without explicit confirmation", async () => {
    const { batch } = await createBatchFixture({ withExistingTarget: true });

    await expect(applyStagedArtworkBatch(batch, { confirmApply: false })).rejects.toThrow(
      /explicit confirmation/
    );
  });

  it("refuses to overwrite an existing backup file", async () => {
    const { batch } = await createBatchFixture({ withExistingTarget: true, withExistingBackup: true });

    await expect(applyStagedArtworkBatch(batch, { confirmApply: true })).rejects.toThrow(
      /Refusing to overwrite the original backup/
    );
  });
});

describe("restoreArtworkBackupBatch", () => {
  it("restores the original target file from backup", async () => {
    const { batch, targetPath } = await createBatchFixture({ withExistingTarget: true });
    const applied = await applyStagedArtworkBatch(batch, { confirmApply: true });

    const result = await restoreArtworkBackupBatch(applied, { confirmRestore: true });

    await expect(readFile(targetPath, "utf8")).resolves.toBe("old-artwork");
    expect(result.restoredOperationCount).toBe(1);
  });

  it("removes a newly introduced target file when there was no prior target", async () => {
    const { batch, targetPath } = await createBatchFixture();
    const applied = await applyStagedArtworkBatch(batch, { confirmApply: true });

    await restoreArtworkBackupBatch(applied, { confirmRestore: true });

    await expect(readFile(targetPath, "utf8")).rejects.toThrow();
  });

  it("refuses to restore without explicit confirmation", async () => {
    const { batch } = await createBatchFixture({ withExistingTarget: true });
    const applied = await applyStagedArtworkBatch(batch, { confirmApply: true });

    await expect(restoreArtworkBackupBatch(applied, { confirmRestore: false })).rejects.toThrow(
      /explicit confirmation/
    );
  });
});