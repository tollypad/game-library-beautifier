import type { StorageAdapter } from "@top10/shared-storage";

import type { ArtworkKind, MetadataCandidate } from "../types";
import { buildSteamGridCacheKey } from "./steamGridDbClient";

export interface SteamGridDbCache {
  read(appId: number, kind: ArtworkKind): Promise<MetadataCandidate[] | null>;
  write(appId: number, kind: ArtworkKind, candidates: MetadataCandidate[]): Promise<void>;
}

export class StorageBackedSteamGridDbCache implements SteamGridDbCache {
  constructor(private readonly storage: StorageAdapter<MetadataCandidate[]>) {}

  async read(appId: number, kind: ArtworkKind): Promise<MetadataCandidate[] | null> {
    return this.storage.get(buildSteamGridCacheKey(appId, kind));
  }

  async write(appId: number, kind: ArtworkKind, candidates: MetadataCandidate[]): Promise<void> {
    await this.storage.set(buildSteamGridCacheKey(appId, kind), candidates);
  }
}
