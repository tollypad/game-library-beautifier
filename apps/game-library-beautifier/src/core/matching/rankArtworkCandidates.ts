import type {
  CandidateRankingPreference,
  MetadataCandidate,
  RankedMetadataCandidate
} from "../types";

function scoreCandidate(
  candidate: MetadataCandidate,
  preference: CandidateRankingPreference
): RankedMetadataCandidate {
  const reasons: string[] = [];
  let score = 0;

  if ((candidate.likes ?? 0) > 0) {
    score += Math.min(candidate.likes ?? 0, 250);
    reasons.push("community approval");
  }

  if (preference.preferredMinWidth && candidate.width >= preference.preferredMinWidth) {
    score += 40;
    reasons.push("meets preferred width");
  }

  if (preference.preferredMinHeight && candidate.height >= preference.preferredMinHeight) {
    score += 40;
    reasons.push("meets preferred height");
  }

  if (candidate.animated) {
    if (preference.allowAnimated) {
      score += 25;
      reasons.push("animated asset allowed");
    } else {
      score -= 75;
      reasons.push("animated asset penalized");
    }
  }

  if (candidate.nsfw) {
    if (preference.allowNsfw) {
      score += 5;
      reasons.push("nsfw allowed");
    } else {
      score -= 200;
      reasons.push("nsfw filtered down");
    }
  }

  if (candidate.mimeType === "image/png") {
    score += 15;
    reasons.push("png preferred for Steam assets");
  }

  return {
    ...candidate,
    rankingScore: score,
    rankingReasons: reasons
  };
}

export function rankArtworkCandidates(
  candidates: MetadataCandidate[],
  preference: CandidateRankingPreference
): RankedMetadataCandidate[] {
  return candidates
    .map((candidate) => scoreCandidate(candidate, preference))
    .sort((left, right) => right.rankingScore - left.rankingScore);
}
