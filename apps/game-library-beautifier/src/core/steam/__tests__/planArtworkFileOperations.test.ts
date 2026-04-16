import { describe, expect, it } from "vitest";

import type { MetadataCandidate, SteamInstalledGame } from "../../types";
import {
  buildArtworkFileOperation,
  buildSteamArtworkFileName,
  buildSteamGridPathForUser,
  determineArtworkFileExtension,
  planArtworkFileOperations,
  validateSteamUserId
} from "../planArtworkFileOperations";

const game: SteamInstalledGame = {
  appId: 570,
  title: "Dota 2",
  libraryPath: "/Steam"
};

const gridCandidate: MetadataCandidate = {
  id: "grid-1",
  appId: 570,
  kind: "grid",
  remoteUrl: "https://example.com/grid.png",
  width: 600,
  height: 900,
  mimeType: "image/png"
};

describe("validateSteamUserId", () => {
  it("accepts numeric user ids and trims whitespace", () => {
    expect(validateSteamUserId(" 123456 ")).toBe("123456");
  });

  it("rejects non-numeric user ids", () => {
    expect(() => validateSteamUserId("../unsafe")).toThrow(/digits only/);
  });
});

describe("determineArtworkFileExtension", () => {
  it("maps supported mime types to file extensions", () => {
    expect(determineArtworkFileExtension("image/png")).toBe("png");
    expect(determineArtworkFileExtension("image/jpeg")).toBe("jpg");
    expect(determineArtworkFileExtension("image/webp")).toBe("webp");
  });

  it("rejects unsupported mime types", () => {
    expect(() => determineArtworkFileExtension("text/plain")).toThrow(/Unsupported artwork mime type/);
  });
});

describe("buildSteamArtworkFileName", () => {
  it("uses Steam-compatible file names for each artwork kind", () => {
    expect(buildSteamArtworkFileName(570, "grid", "png")).toBe("570p.png");
    expect(buildSteamArtworkFileName(570, "hero", "png")).toBe("570_hero.png");
    expect(buildSteamArtworkFileName(570, "logo", "png")).toBe("570_logo.png");
    expect(buildSteamArtworkFileName(570, "icon", "png")).toBe("570_icon.png");
  });
});

describe("buildSteamGridPathForUser", () => {
  it("builds a validated grid path beneath the Steam userdata root", () => {
    expect(buildSteamGridPathForUser("/Steam/userdata", "123")).toBe("/Steam/userdata/123/config/grid");
  });

  it("rejects traversal attempts in the Steam user id", () => {
    expect(() => buildSteamGridPathForUser("/Steam/userdata", "123/../../bad")).toThrow(/digits only/);
  });
});

describe("buildArtworkFileOperation", () => {
  it("creates deterministic target and backup file paths", () => {
    const operation = buildArtworkFileOperation(
      gridCandidate,
      "/Steam/userdata/123/config/grid",
      "/Backups/steam-grid/123/570"
    );

    expect(operation.targetPath).toBe("/Steam/userdata/123/config/grid/570p.png");
    expect(operation.backupPath).toBe("/Backups/steam-grid/123/570/570p.png");
  });
});

describe("planArtworkFileOperations", () => {
  it("builds a batch plan with validated grid and backup directories", () => {
    const batch = planArtworkFileOperations(game, "/Steam/userdata", "123", [gridCandidate], {
      backupRootPath: "/Backups/steam-grid"
    });

    expect(batch.gridDirectoryPath).toBe("/Steam/userdata/123/config/grid");
    expect(batch.backupDirectoryPath).toBe("/Backups/steam-grid/123/570");
    expect(batch.operations).toHaveLength(1);
    expect(batch.operations[0]?.targetPath).toBe("/Steam/userdata/123/config/grid/570p.png");
  });
});