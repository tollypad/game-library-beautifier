import path from "node:path";

import { artworkKinds, type ArtworkKind } from "../core/types";

export interface SteamArtworkWorkflowCliArgs {
  help: boolean;
  libraryFoldersPath?: string;
  steamUserDataRoot: string;
  steamUserId: string;
  backupRootPath: string;
  stagingRootPath: string;
  cacheFilePath: string;
  jsonOutputPath?: string;
  gameAppIds?: number[];
  selectedKinds?: ArtworkKind[];
  forceRefresh: boolean;
  apply: boolean;
  confirmApply: boolean;
}

const supportedKinds = new Set<ArtworkKind>(artworkKinds);

export function parseSteamArtworkWorkflowArgs(argv: string[]): SteamArtworkWorkflowCliArgs {
  const options = new Map<string, string>();
  const flags = new Set<string>();

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token?.startsWith("--")) {
      throw new Error(`Unexpected argument: ${token ?? "<missing>"}`);
    }

    if (isBooleanFlag(token)) {
      flags.add(token);
      continue;
    }

    const value = argv[index + 1];
    if (!value || value.startsWith("--")) {
      throw new Error(`Option ${token} requires a value.`);
    }

    options.set(token, value);
    index += 1;
  }

  const help = flags.has("--help");
  if (help) {
    return {
      help: true,
      steamUserDataRoot: "",
      steamUserId: "",
      backupRootPath: "",
      stagingRootPath: "",
      cacheFilePath: "",
      forceRefresh: false,
      apply: false,
      confirmApply: false
    };
  }

  const stagingRootPath = requireOption(options, "--staging-root");
  const apply = flags.has("--apply");
  const confirmApply = flags.has("--confirm-apply");

  if (apply && !confirmApply) {
    throw new Error("--apply requires --confirm-apply.");
  }

  const parsedArgs: SteamArtworkWorkflowCliArgs = {
    help: false,
    steamUserDataRoot: requireOption(options, "--steam-userdata-root"),
    steamUserId: requireOption(options, "--steam-user-id"),
    backupRootPath: requireOption(options, "--backup-root"),
    stagingRootPath,
    cacheFilePath: options.get("--cache-file") ?? path.join(stagingRootPath, "steamgriddb-cache.json"),
    forceRefresh: flags.has("--force-refresh"),
    apply,
    confirmApply
  };

  const libraryFoldersPath = options.get("--library-folders");
  if (libraryFoldersPath) {
    parsedArgs.libraryFoldersPath = libraryFoldersPath;
  }

  const jsonOutputPath = options.get("--json-output");
  if (jsonOutputPath) {
    parsedArgs.jsonOutputPath = jsonOutputPath;
  }

  const gameAppIds = parseAppIds(options.get("--app-ids"));
  if (gameAppIds) {
    parsedArgs.gameAppIds = gameAppIds;
  }

  const selectedKinds = parseKinds(options.get("--kinds"));
  if (selectedKinds) {
    parsedArgs.selectedKinds = selectedKinds;
  }

  return parsedArgs;
}

export function buildSteamArtworkWorkflowUsage(): string {
  return [
    "Usage:",
    "  tsx src/cli/runSteamArtworkWorkflow.ts --steam-userdata-root <path> --steam-user-id <id> --backup-root <path> --staging-root <path> [options]",
    "",
    "Options:",
    "  --library-folders <path>   Explicit Steam libraryfolders.vdf path",
    "  --steam-userdata-root <path>",
    "  --steam-user-id <id>",
    "  --backup-root <path>",
    "  --staging-root <path>",
    "  --cache-file <path>       Optional persistent metadata cache file",
    "  --json-output <path>      Optional JSON workflow result export path",
    "  --app-ids <ids>           Comma-separated Steam app ids",
    "  --kinds <kinds>           Comma-separated artwork kinds: grid,hero,logo,icon",
    "  --force-refresh           Ignore cached metadata results",
    "  --apply                   Copy staged artwork into Steam targets",
    "  --confirm-apply           Required together with --apply"
  ].join("\n");
}

function requireOption(options: Map<string, string>, key: string): string {
  const value = options.get(key)?.trim();
  if (!value) {
    throw new Error(`Missing required option ${key}.`);
  }

  return value;
}

function parseAppIds(value: string | undefined): number[] | undefined {
  if (!value) {
    return undefined;
  }

  const appIds = value
    .split(",")
    .map((segment) => Number.parseInt(segment.trim(), 10))
    .filter((appId) => Number.isInteger(appId));

  if (appIds.length === 0) {
    throw new Error("--app-ids must contain at least one integer Steam app id.");
  }

  return [...new Set(appIds)];
}

function parseKinds(value: string | undefined): ArtworkKind[] | undefined {
  if (!value) {
    return undefined;
  }

  const kinds = value.split(",").map((segment) => segment.trim().toLowerCase());
  if (kinds.length === 0) {
    throw new Error("--kinds must contain at least one artwork kind.");
  }

  const invalidKind = kinds.find((kind) => !supportedKinds.has(kind as ArtworkKind));
  if (invalidKind) {
    throw new Error(`Unsupported artwork kind: ${invalidKind}`);
  }

  return [...new Set(kinds as ArtworkKind[])];
}

function isBooleanFlag(token: string): boolean {
  return (
    token === "--help" ||
    token === "--force-refresh" ||
    token === "--apply" ||
    token === "--confirm-apply"
  );
}