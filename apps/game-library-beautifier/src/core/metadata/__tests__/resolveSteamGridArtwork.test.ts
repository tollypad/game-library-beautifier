import { describe, expect, it, vi } from "vitest";

import type { SteamInstalledGame } from "../../types";
import {
  enrichSteamScanWithArtwork,
  resolveSteamGridArtworkForGame,
  resolveSteamGridArtworkForGames
} from "../resolveSteamGridArtwork";
import type { MetadataCandidateLookupService } from "../fetchSteamGridDbCandidates";

function createLookupService(
  implementation: MetadataCandidateLookupService["getCandidates"]
): MetadataCandidateLookupService {
  return {
    getCandidates: implementation
  };
}

const dota2Game: SteamInstalledGame = {
  appId: 570,
  title: "Dota 2",
  libraryPath: "/Steam"
};

const counterStrikeGame: SteamInstalledGame = {
  appId: 730,
  title: "Counter-Strike 2",
  libraryPath: "/Steam"
};

const sampleGames: SteamInstalledGame[] = [dota2Game, counterStrikeGame];

describe("resolveSteamGridArtworkForGame", () => {
  it("resolves requested artwork kinds and leaves other kinds empty", async () => {
    const getCandidates = vi.fn<MetadataCandidateLookupService["getCandidates"]>(
      async (appId, kind) => [
        {
          id: `${kind}-${appId}`,
          appId,
          kind,
          remoteUrl: `https://example.com/${appId}/${kind}.png`,
          width: 600,
          height: 900,
          mimeType: "image/png"
        }
      ]
    );

    const result = await resolveSteamGridArtworkForGame(
      dota2Game,
      createLookupService(getCandidates),
      { kinds: ["grid", "hero"] }
    );

    expect(result.candidates.grid).toHaveLength(1);
    expect(result.candidates.hero).toHaveLength(1);
    expect(result.candidates.logo).toEqual([]);
    expect(result.candidates.icon).toEqual([]);
    expect(result.failures).toEqual([]);
    expect(getCandidates).toHaveBeenCalledTimes(2);
  });

  it("records lookup failures without aborting the whole game resolution", async () => {
    const getCandidates = vi.fn<MetadataCandidateLookupService["getCandidates"]>(
      async (appId, kind) => {
        if (kind === "hero") {
          throw new Error("rate limited");
        }

        return [
          {
            id: `${kind}-${appId}`,
            appId,
            kind,
            remoteUrl: `https://example.com/${appId}/${kind}.png`,
            width: 600,
            height: 900,
            mimeType: "image/png"
          }
        ];
      }
    );

    const result = await resolveSteamGridArtworkForGame(
      dota2Game,
      createLookupService(getCandidates),
      { kinds: ["grid", "hero"] }
    );

    expect(result.candidates.grid).toHaveLength(1);
    expect(result.candidates.hero).toEqual([]);
    expect(result.failures).toEqual([
      {
        kind: "hero",
        provider: "steamgriddb",
        message: "rate limited"
      }
    ]);
  });
});

describe("resolveSteamGridArtworkForGames", () => {
  it("passes forceRefresh through to the metadata service for each game", async () => {
    const getCandidates = vi.fn<MetadataCandidateLookupService["getCandidates"]>(
      async (appId, kind, options) => [
        {
          id: `${kind}-${appId}`,
          appId,
          kind,
          remoteUrl: `https://example.com/${appId}/${kind}.png`,
          width: 600,
          height: 900,
          mimeType: "image/png",
          animated: options?.forceRefresh ?? false
        }
      ]
    );

    const results = await resolveSteamGridArtworkForGames(sampleGames, createLookupService(getCandidates), {
      kinds: ["icon"],
      forceRefresh: true
    });

    expect(results).toHaveLength(2);
    expect(getCandidates).toHaveBeenCalledTimes(2);
    expect(getCandidates).toHaveBeenNthCalledWith(1, 570, "icon", { forceRefresh: true });
    expect(getCandidates).toHaveBeenNthCalledWith(2, 730, "icon", { forceRefresh: true });
  });
});

describe("enrichSteamScanWithArtwork", () => {
  it("attaches artwork results to an existing Steam scan result", async () => {
    const getCandidates = vi.fn<MetadataCandidateLookupService["getCandidates"]>(async () => []);
    const scanResult = {
      libraryFoldersPath: "/Steam/steamapps/libraryfolders.vdf",
      libraries: [
        {
          rootPath: "/Steam",
          manifestFileNames: ["appmanifest_570.acf"]
        }
      ],
      games: [dota2Game],
      summary: {
        title: "Steam library scan summary",
        lines: ["Installed games discovered: 1"]
      }
    };

    const result = await enrichSteamScanWithArtwork(scanResult, createLookupService(getCandidates), {
      kinds: ["grid"]
    });

    expect(result.libraryFoldersPath).toBe(scanResult.libraryFoldersPath);
    expect(result.artworkResults).toHaveLength(1);
    expect(result.artworkResults[0]?.game.appId).toBe(570);
  });
});