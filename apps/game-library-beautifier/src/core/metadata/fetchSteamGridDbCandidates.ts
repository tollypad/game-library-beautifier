import type { ArtworkKind, MetadataCandidate } from "../types";
import {
  buildSteamGridDbRequestPath,
  normalizeSteamGridAsset,
  type SteamGridDbGridAsset
} from "./steamGridDbClient";
import type { SteamGridDbCache } from "./steamGridDbCache";

const steamGridDbApiKeyEnvVarName = "STEAMGRIDDB_API_KEY";
const defaultRequestTimeoutMs = 10_000;

interface SteamGridDbApiResponse {
  success?: boolean;
  data?: SteamGridDbGridAsset[];
}

export interface MetadataCandidateLookupService {
  getCandidates(
    appId: number,
    kind: ArtworkKind,
    options?: LookupSteamGridDbCandidatesOptions
  ): Promise<MetadataCandidate[]>;
}

export interface FetchSteamGridDbCandidatesOptions {
  apiKey?: string | null;
  cache: SteamGridDbCache;
  fetchImplementation?: typeof fetch;
  requestTimeoutMs?: number;
}

export interface LookupSteamGridDbCandidatesOptions {
  forceRefresh?: boolean;
}

export class SteamGridDbCandidateService implements MetadataCandidateLookupService {
  private readonly apiKey: string | null;
  private readonly cache: SteamGridDbCache;
  private readonly fetchImplementation: typeof fetch;
  private readonly requestTimeoutMs: number;

  constructor(options: FetchSteamGridDbCandidatesOptions) {
    this.apiKey = normalizeApiKey(options.apiKey ?? null);
    this.cache = options.cache;
    this.fetchImplementation = options.fetchImplementation ?? fetch;
    this.requestTimeoutMs = options.requestTimeoutMs ?? defaultRequestTimeoutMs;
  }

  async getCandidates(
    appId: number,
    kind: ArtworkKind,
    options: LookupSteamGridDbCandidatesOptions = {}
  ): Promise<MetadataCandidate[]> {
    if (!options.forceRefresh) {
      const cached = await this.cache.read(appId, kind);
      if (cached) {
        return cached;
      }
    }

    if (!this.apiKey) {
      throw new Error(
        `SteamGridDB API key is required. Set ${steamGridDbApiKeyEnvVarName} or pass an explicit apiKey.`
      );
    }

    const url = new URL(buildSteamGridDbRequestPath(appId, kind));
    const response = await this.fetchImplementation(url, {
      method: "GET",
      headers: new Headers({
        Accept: "application/json",
        Authorization: `Bearer ${this.apiKey}`
      }),
      signal: AbortSignal.timeout(this.requestTimeoutMs)
    });

    if (!response.ok) {
      throw new Error(`SteamGridDB request failed with status ${response.status}.`);
    }

    const payload = (await response.json()) as SteamGridDbApiResponse;
    if (!payload.success || !Array.isArray(payload.data)) {
      throw new Error("SteamGridDB response did not include a successful data payload.");
    }

    const normalized = payload.data.map((asset) => normalizeSteamGridAsset(appId, kind, asset));
    await this.cache.write(appId, kind, normalized);
    return normalized;
  }
}

export function readSteamGridDbApiKeyFromEnv(
  environment: NodeJS.ProcessEnv = process.env
): string | null {
  return normalizeApiKey(environment[steamGridDbApiKeyEnvVarName] ?? null);
}

function normalizeApiKey(value: string | null): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim();
  return normalized ? normalized : null;
}
