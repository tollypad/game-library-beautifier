import { buildSummaryBlock } from "@top10/shared-ui";

import { scanDefaultSteamInstallation, scanSteamInstallationFromLibraryFolders } from "../core/steam/scanInstalledSteamGames";

async function main(): Promise<void> {
  const explicitPath = process.argv[2];
  const result = explicitPath
    ? await scanSteamInstallationFromLibraryFolders(explicitPath)
    : await scanDefaultSteamInstallation();

  if (!result) {
    console.error("No Steam libraryfolders.vdf file was found for the current platform.");
    process.exitCode = 1;
    return;
  }

  console.log(buildSummaryBlock(result.summary));
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown scan failure";
  console.error(`Steam scan failed: ${message}`);
  process.exitCode = 1;
});
