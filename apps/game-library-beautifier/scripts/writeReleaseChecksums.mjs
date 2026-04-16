import { createHash } from "node:crypto";
import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDirectoryPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const releaseDirectoryPath = path.join(rootDirectoryPath, "release");
const outputFilePath = path.join(releaseDirectoryPath, "SHA256SUMS.txt");
const includedExtensions = new Set([".dmg", ".zip", ".appimage", ".gz", ".exe", ".blockmap", ".yml"]);

const artifactPaths = await collectArtifacts(releaseDirectoryPath);

if (artifactPaths.length === 0) {
  console.log("No release artifacts found. Skipping checksum generation.");
  process.exit(0);
}

const checksumLines = [];
for (const artifactPath of artifactPaths) {
  const content = await readFile(artifactPath);
  const digest = createHash("sha256").update(content).digest("hex");
  const relativePath = path.relative(releaseDirectoryPath, artifactPath);
  checksumLines.push(`${digest}  ${relativePath}`);
}

await writeFile(outputFilePath, `${checksumLines.join("\n")}\n`, "utf8");
console.log(`Wrote ${artifactPaths.length} checksum entries to ${outputFilePath}`);

async function collectArtifacts(directoryPath) {
  const entries = await readdir(directoryPath, { withFileTypes: true });
  const artifactPaths = [];

  for (const entry of entries) {
    const entryPath = path.join(directoryPath, entry.name);
    if (entry.isDirectory()) {
      artifactPaths.push(...(await collectArtifacts(entryPath)));
      continue;
    }

    if (entry.name === "SHA256SUMS.txt") {
      continue;
    }

    const normalizedExtension = path.extname(entry.name).toLowerCase();
    if (!includedExtensions.has(normalizedExtension)) {
      continue;
    }

    const entryStats = await stat(entryPath);
    if (entryStats.isFile()) {
      artifactPaths.push(entryPath);
    }
  }

  return artifactPaths.sort();
}