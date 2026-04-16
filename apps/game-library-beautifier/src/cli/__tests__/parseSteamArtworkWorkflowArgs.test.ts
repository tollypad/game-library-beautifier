import { describe, expect, it } from "vitest";

import {
  buildSteamArtworkWorkflowUsage,
  parseSteamArtworkWorkflowArgs
} from "../parseSteamArtworkWorkflowArgs";

describe("parseSteamArtworkWorkflowArgs", () => {
  it("supports --help without requiring any other options", () => {
    const result = parseSteamArtworkWorkflowArgs(["--help"]);

    expect(result.help).toBe(true);
    expect(result.apply).toBe(false);
  });

  it("parses required options and defaults cache path under the staging root", () => {
    const result = parseSteamArtworkWorkflowArgs([
      "--steam-userdata-root",
      "/Steam/userdata",
      "--steam-user-id",
      "123",
      "--backup-root",
      "/Backups/steam-grid",
      "--staging-root",
      "/tmp/top10-stage"
    ]);

    expect(result.steamUserDataRoot).toBe("/Steam/userdata");
    expect(result.cacheFilePath).toBe("/tmp/top10-stage/steamgriddb-cache.json");
    expect(result.help).toBe(false);
    expect(result.apply).toBe(false);
  });

  it("parses selected kinds, app ids, and apply flags", () => {
    const result = parseSteamArtworkWorkflowArgs([
      "--steam-userdata-root",
      "/Steam/userdata",
      "--steam-user-id",
      "123",
      "--backup-root",
      "/Backups/steam-grid",
      "--staging-root",
      "/tmp/top10-stage",
      "--library-folders",
      "/Steam/steamapps/libraryfolders.vdf",
      "--json-output",
      "/tmp/top10-stage/workflow.json",
      "--app-ids",
      "570,730,570",
      "--kinds",
      "grid,hero",
      "--force-refresh",
      "--apply",
      "--confirm-apply"
    ]);

    expect(result.libraryFoldersPath).toBe("/Steam/steamapps/libraryfolders.vdf");
    expect(result.jsonOutputPath).toBe("/tmp/top10-stage/workflow.json");
    expect(result.gameAppIds).toEqual([570, 730]);
    expect(result.selectedKinds).toEqual(["grid", "hero"]);
    expect(result.forceRefresh).toBe(true);
    expect(result.apply).toBe(true);
    expect(result.confirmApply).toBe(true);
  });

  it("rejects apply without explicit confirmation", () => {
    expect(() =>
      parseSteamArtworkWorkflowArgs([
        "--steam-userdata-root",
        "/Steam/userdata",
        "--steam-user-id",
        "123",
        "--backup-root",
        "/Backups/steam-grid",
        "--staging-root",
        "/tmp/top10-stage",
        "--apply"
      ])
    ).toThrow(/requires --confirm-apply/);
  });

  it("rejects unsupported kinds", () => {
    expect(() =>
      parseSteamArtworkWorkflowArgs([
        "--steam-userdata-root",
        "/Steam/userdata",
        "--steam-user-id",
        "123",
        "--backup-root",
        "/Backups/steam-grid",
        "--staging-root",
        "/tmp/top10-stage",
        "--kinds",
        "banner"
      ])
    ).toThrow(/Unsupported artwork kind/);
  });
});

describe("buildSteamArtworkWorkflowUsage", () => {
  it("includes the required options in the help output", () => {
    expect(buildSteamArtworkWorkflowUsage()).toContain("--steam-userdata-root <path>");
    expect(buildSteamArtworkWorkflowUsage()).toContain("--confirm-apply");
    expect(buildSteamArtworkWorkflowUsage()).toContain("--json-output <path>");
  });
});