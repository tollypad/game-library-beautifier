import path from "node:path";

import { app } from "electron";

import {
  buildVersionedStorageKey,
  JsonFileStorageAdapter,
  type StorageAdapter
} from "@top10/shared-storage";

import { artworkKinds, type ArtworkKind } from "../core/types";
import type {
  GameLibraryDesktopSettings,
  GameLibraryDesktopSettingsState,
  SaveGameLibraryDesktopSettingsRequest
} from "../shell/settingsBridge";

const desktopSettingsStorageKey = buildVersionedStorageKey(
  "game-library-beautifier",
  1,
  "desktop-settings"
);

export interface PersistedGameLibraryDesktopSettings extends GameLibraryDesktopSettings {
  steamGridDbApiKey?: string;
}

type SettingsStringKey =
  | "steamUserDataRoot"
  | "steamUserId"
  | "backupRootPath"
  | "stagingRootPath"
  | "libraryFoldersPath"
  | "jsonOutputPath";

type MutableSettingsTarget = GameLibraryDesktopSettings | PersistedGameLibraryDesktopSettings;

export class GameLibrarySettingsStore {
  constructor(
    private readonly storage: StorageAdapter<PersistedGameLibraryDesktopSettings>,
    private readonly storageKey = desktopSettingsStorageKey
  ) {}

  async loadState(): Promise<GameLibraryDesktopSettingsState> {
    const persisted = await this.readPersistedSettings();

    return {
      settings: sanitizeSettingsForRenderer(persisted),
      hasApiKey: typeof persisted.steamGridDbApiKey === "string" && persisted.steamGridDbApiKey.length > 0
    };
  }

  async readApiKey(): Promise<string | null> {
    const persisted = await this.readPersistedSettings();
    return persisted.steamGridDbApiKey ?? null;
  }

  async save(
    request: SaveGameLibraryDesktopSettingsRequest
  ): Promise<GameLibraryDesktopSettingsState> {
    const existing = await this.readPersistedSettings();
    const next = normalizeSavedSettings(request, existing);

    await this.storage.set(this.storageKey, next);
    return {
      settings: sanitizeSettingsForRenderer(next),
      hasApiKey: typeof next.steamGridDbApiKey === "string" && next.steamGridDbApiKey.length > 0
    };
  }

  private async readPersistedSettings(): Promise<PersistedGameLibraryDesktopSettings> {
    return (await this.storage.get(this.storageKey)) ?? {};
  }
}

export function buildGameLibrarySettingsFilePath(userDataPath: string): string {
  return path.join(userDataPath, "game-library-settings.json");
}

export function createGameLibrarySettingsStore(
  filePath = buildGameLibrarySettingsFilePath(app.getPath("userData"))
): GameLibrarySettingsStore {
  return new GameLibrarySettingsStore(
    new JsonFileStorageAdapter<PersistedGameLibraryDesktopSettings>(filePath)
  );
}

function normalizeSavedSettings(
  request: SaveGameLibraryDesktopSettingsRequest,
  existing: PersistedGameLibraryDesktopSettings
): PersistedGameLibraryDesktopSettings {
  const normalized: PersistedGameLibraryDesktopSettings = {
    ...sanitizeSettingsForRenderer(existing)
  };

  assignNormalizedString(normalized, "steamUserDataRoot", request.steamUserDataRoot);
  assignNormalizedString(normalized, "steamUserId", normalizeSteamUserId(request.steamUserId));
  assignNormalizedString(normalized, "backupRootPath", request.backupRootPath);
  assignNormalizedString(normalized, "stagingRootPath", request.stagingRootPath);
  assignNormalizedString(normalized, "libraryFoldersPath", request.libraryFoldersPath);
  assignNormalizedString(normalized, "jsonOutputPath", request.jsonOutputPath);
  assignNormalizedKinds(normalized, request.selectedKinds);
  assignNormalizedAppIds(normalized, request.gameAppIds);

  if (request.clearApiKey === true) {
    delete normalized.steamGridDbApiKey;
  } else {
    const normalizedApiKey = normalizeOptionalString(request.steamGridDbApiKey);
    if (normalizedApiKey) {
      normalized.steamGridDbApiKey = normalizedApiKey;
    } else if (existing.steamGridDbApiKey) {
      normalized.steamGridDbApiKey = existing.steamGridDbApiKey;
    }
  }

  return normalized;
}

function sanitizeSettingsForRenderer(
  settings: PersistedGameLibraryDesktopSettings
): GameLibraryDesktopSettings {
  const sanitized: GameLibraryDesktopSettings = {};

  assignNormalizedString(sanitized, "steamUserDataRoot", settings.steamUserDataRoot);
  assignNormalizedString(sanitized, "steamUserId", normalizeSteamUserId(settings.steamUserId));
  assignNormalizedString(sanitized, "backupRootPath", settings.backupRootPath);
  assignNormalizedString(sanitized, "stagingRootPath", settings.stagingRootPath);
  assignNormalizedString(sanitized, "libraryFoldersPath", settings.libraryFoldersPath);
  assignNormalizedString(sanitized, "jsonOutputPath", settings.jsonOutputPath);
  assignNormalizedKinds(sanitized, settings.selectedKinds);
  assignNormalizedAppIds(sanitized, settings.gameAppIds);

  return sanitized;
}

function assignNormalizedString(
  target: MutableSettingsTarget,
  key: SettingsStringKey,
  value: string | undefined
): void {
  const normalizedValue = normalizeOptionalString(value);

  if (normalizedValue) {
    target[key] = normalizedValue;
    return;
  }

  delete target[key];
}

function assignNormalizedKinds(
  target: MutableSettingsTarget,
  value: ArtworkKind[] | undefined
): void {
  if (value === undefined) {
    return;
  }

  const normalizedKinds = [...new Set(value.map((kind) => kind.trim()))].filter((kind): kind is ArtworkKind => {
    return artworkKinds.includes(kind as ArtworkKind);
  });

  if (normalizedKinds.length > 0) {
    target.selectedKinds = normalizedKinds;
    return;
  }

  delete target.selectedKinds;
}

function assignNormalizedAppIds(
  target: MutableSettingsTarget,
  value: number[] | undefined
): void {
  if (value === undefined) {
    return;
  }

  const normalizedAppIds = [...new Set(value.filter((appId) => Number.isInteger(appId) && appId > 0))];
  if (normalizedAppIds.length > 0) {
    target.gameAppIds = normalizedAppIds;
    return;
  }

  delete target.gameAppIds;
}

function normalizeOptionalString(value: string | undefined): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const normalizedValue = value.trim();
  return normalizedValue ? normalizedValue : undefined;
}

function normalizeSteamUserId(value: string | undefined): string | undefined {
  const normalizedValue = normalizeOptionalString(value);
  if (!normalizedValue) {
    return undefined;
  }

  if (!/^\d+$/.test(normalizedValue)) {
    throw new Error("Saved Steam user id must contain digits only.");
  }

  return normalizedValue;
}