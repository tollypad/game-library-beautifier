import type { ExportableSummary } from "@top10/shared-types";
import type { ComparisonSnapshot, RankedMetadataCandidate } from "../types";

export function buildComparisonSnapshot(
  gameTitle: string,
  beforeArtworkCount: number,
  replacements: RankedMetadataCandidate[]
): ComparisonSnapshot {
  return {
    generatedAt: new Date().toISOString(),
    gameTitle,
    beforeArtworkCount,
    replacementArtworkCount: replacements.length,
    summaryLines: replacements.map(
      (candidate) =>
        `${candidate.kind}: ${candidate.width}x${candidate.height} from ${candidate.authorName ?? "unknown"}`
    )
  };
}

export function buildExportableComparisonSummary(
  snapshot: ComparisonSnapshot
): ExportableSummary {
  return {
    title: `${snapshot.gameTitle} artwork update`,
    lines: [
      `Before artwork count: ${snapshot.beforeArtworkCount}`,
      `Replacement artwork count: ${snapshot.replacementArtworkCount}`,
      ...snapshot.summaryLines
    ]
  };
}
