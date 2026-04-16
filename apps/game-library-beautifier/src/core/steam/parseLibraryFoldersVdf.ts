const keyValuePattern = /^"([^"]+)"\s+"([^"]*)"$/;
const standaloneKeyPattern = /^"([^"]+)"$/;
const numericSectionPattern = /^\d+$/;

function decodeSteamPath(rawPath: string): string {
  return rawPath.replace(/\\\\/g, "\\");
}

export function parseSteamLibraryFolderPaths(vdfContent: string): string[] {
  const lines = vdfContent.split(/\r?\n/);
  const sectionStack: string[] = [];
  let pendingSectionKey: string | null = null;
  const discoveredPaths: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }

    if (trimmed === "{") {
      if (pendingSectionKey) {
        sectionStack.push(pendingSectionKey);
        pendingSectionKey = null;
      }
      continue;
    }

    if (trimmed === "}") {
      sectionStack.pop();
      pendingSectionKey = null;
      continue;
    }

    const keyValueMatch = keyValuePattern.exec(trimmed);
    if (keyValueMatch) {
      const key = keyValueMatch[1];
      const value = keyValueMatch[2];
      const activeSection = sectionStack.at(-1);
      if (key && value && key === "path" && activeSection && numericSectionPattern.test(activeSection)) {
        discoveredPaths.push(decodeSteamPath(value));
      }
      continue;
    }

    const standaloneKeyMatch = standaloneKeyPattern.exec(trimmed);
    if (standaloneKeyMatch) {
      pendingSectionKey = standaloneKeyMatch[1] ?? null;
    }
  }

  return [...new Set(discoveredPaths)];
}
