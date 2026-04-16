import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import type { SteamArtworkWorkflowResult } from "../core/steam/runSteamArtworkWorkflow";

export async function writeWorkflowJsonOutput(
  outputPath: string,
  result: SteamArtworkWorkflowResult
): Promise<string> {
  const resolvedOutputPath = path.resolve(outputPath);
  await mkdir(path.dirname(resolvedOutputPath), { recursive: true });
  await writeFile(resolvedOutputPath, `${JSON.stringify(result, null, 2)}\n`, "utf8");
  return resolvedOutputPath;
}