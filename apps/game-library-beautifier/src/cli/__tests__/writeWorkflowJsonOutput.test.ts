import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import type { SteamInstalledGame } from "../../core/types";
import { writeWorkflowJsonOutput } from "../writeWorkflowJsonOutput";

const tempDirectories: string[] = [];

async function createTempDirectory(): Promise<string> {
  const tempDirectory = await mkdtemp(path.join(os.tmpdir(), "top10-cli-json-"));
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

describe("writeWorkflowJsonOutput", () => {
  it("writes a JSON file for the workflow result", async () => {
    const rootPath = await createTempDirectory();
    const outputPath = path.join(rootPath, "exports", "workflow.json");

    const resolvedPath = await writeWorkflowJsonOutput(outputPath, {
      scanResult: {
        libraryFoldersPath: "/Steam/steamapps/libraryfolders.vdf",
        libraries: [],
        games: [game],
        summary: {
          title: "scan",
          lines: []
        }
      },
      processedGames: [game],
      gameResults: [
        {
          game,
          metadataFailures: [],
          rankedCandidates: {
            grid: [],
            hero: [],
            logo: [],
            icon: []
          },
          selectedCandidates: [],
          reviewSummary: {
            title: "review",
            lines: []
          }
        }
      ],
      summary: {
        title: "workflow",
        lines: ["ok"]
      }
    });

    expect(resolvedPath).toBe(outputPath);
    await expect(readFile(outputPath, "utf8")).resolves.toContain('"title": "workflow"');
  });
});