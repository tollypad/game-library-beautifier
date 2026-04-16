import { describe, expect, it } from "vitest";

import { rankArtworkCandidates } from "../rankArtworkCandidates";
import type { MetadataCandidate } from "../../types";

describe("rankArtworkCandidates", () => {
  it("prefers highly liked PNG assets that meet preferred dimensions", () => {
    const candidates: MetadataCandidate[] = [
      {
        id: "low-score",
        appId: 570,
        kind: "grid",
        remoteUrl: "https://example.com/low.png",
        width: 300,
        height: 200,
        mimeType: "image/png",
        likes: 5
      },
      {
        id: "high-score",
        appId: 570,
        kind: "grid",
        remoteUrl: "https://example.com/high.png",
        width: 600,
        height: 900,
        mimeType: "image/png",
        likes: 120
      }
    ];

    const ranked = rankArtworkCandidates(candidates, {
      preferredMinWidth: 460,
      preferredMinHeight: 215,
      allowAnimated: false,
      allowNsfw: false
    });

    expect(ranked[0]?.id).toBe("high-score");
    expect(ranked[0]?.rankingReasons).toContain("community approval");
    expect(ranked[0]?.rankingReasons).toContain("meets preferred width");
  });

  it("penalizes animated and nsfw assets when preferences disallow them", () => {
    const candidates: MetadataCandidate[] = [
      {
        id: "safe",
        appId: 123,
        kind: "hero",
        remoteUrl: "https://example.com/safe.png",
        width: 1920,
        height: 622,
        mimeType: "image/png"
      },
      {
        id: "risky",
        appId: 123,
        kind: "hero",
        remoteUrl: "https://example.com/risky.gif",
        width: 1920,
        height: 622,
        mimeType: "image/gif",
        animated: true,
        nsfw: true,
        likes: 400
      }
    ];

    const ranked = rankArtworkCandidates(candidates, {
      allowAnimated: false,
      allowNsfw: false
    });

    expect(ranked[0]?.id).toBe("safe");
    expect(ranked[1]?.rankingReasons).toContain("animated asset penalized");
    expect(ranked[1]?.rankingReasons).toContain("nsfw filtered down");
  });
});
