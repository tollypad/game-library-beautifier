import type { SteamAppManifestRef, SteamLibraryLocation } from "../types";

const appManifestPattern = /^appmanifest_(\d+)\.acf$/;

export function parseAppManifestFileName(fileName: string, rootPath: string): SteamAppManifestRef | null {
  const match = appManifestPattern.exec(fileName);
  const appIdSegment = match?.[1];
  if (!appIdSegment) {
    return null;
  }

  const appId = Number.parseInt(appIdSegment, 10);
  if (!Number.isInteger(appId)) {
    return null;
  }

  return {
    appId,
    fileName,
    manifestPath: `${rootPath}/steamapps/${fileName}`
  };
}

export function collectSteamAppManifestRefs(
  libraries: SteamLibraryLocation[]
): SteamAppManifestRef[] {
  return libraries
    .flatMap((library) =>
      library.manifestFileNames
        .map((fileName) => parseAppManifestFileName(fileName, library.rootPath))
        .filter((entry): entry is SteamAppManifestRef => entry !== null)
    )
    .sort((left, right) => left.appId - right.appId);
}

export function dedupeSteamLibraries(libraries: SteamLibraryLocation[]): SteamLibraryLocation[] {
  const seen = new Set<string>();

  return libraries.filter((library) => {
    const normalized = library.rootPath.replace(/\/+$/, "");
    if (seen.has(normalized)) {
      return false;
    }

    seen.add(normalized);
    return true;
  });
}

export function buildSteamUserGridPath(userDataRoot: string, userId: string): string {
  const normalizedRoot = userDataRoot.replace(/\/+$/, "");
  return `${normalizedRoot}/${userId}/config/grid`;
}
