import type { ArtworkKind, MetadataCandidate } from "../types";

const steamGridDbBaseUrl = "https://www.steamgriddb.com/api/v2";

export interface SteamGridDbGridAsset {
  id: number;
  score?: number;
  style?: string;
  width: number;
  height: number;
  nsfw?: boolean;
  animated?: boolean;
  mime?: string;
  url: string;
  author?: {
    name?: string;
  };
}

export function buildSteamGridDbRequestPath(appId: number, kind: ArtworkKind): string {
  const routeByKind: Record<ArtworkKind, string> = {
    grid: "grids",
    hero: "heroes",
    logo: "logos",
    icon: "icons"
  };

  return `${steamGridDbBaseUrl}/${routeByKind[kind]}/game/${appId}`;
}

export function normalizeSteamGridAsset(
  appId: number,
  kind: ArtworkKind,
  asset: SteamGridDbGridAsset
): MetadataCandidate {
  const candidate: MetadataCandidate = {
    id: `sgdb-${kind}-${asset.id}`,
    appId,
    kind,
    remoteUrl: asset.url,
    width: asset.width,
    height: asset.height,
    mimeType: asset.mime ?? "image/png",
    animated: asset.animated ?? false,
    nsfw: asset.nsfw ?? false
  };

  if (asset.author?.name) {
    candidate.authorName = asset.author.name;
  }

  if (typeof asset.score === "number") {
    candidate.likes = asset.score;
  }

  return candidate;
}

export function buildSteamGridCacheKey(appId: number, kind: ArtworkKind): string {
  return `steamgriddb:${appId}:${kind}`;
}
