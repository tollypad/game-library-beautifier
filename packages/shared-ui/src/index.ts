import type { AppDescriptor, ExportableSummary } from "@top10/shared-types";

export interface AppHeroCard {
  eyebrow: string;
  title: string;
  body: string;
  callout: string;
}

export function buildAppHeroCard(app: AppDescriptor): AppHeroCard {
  return {
    eyebrow: app.kind === "desktop" ? "Desktop Utility" : "Browser Extension",
    title: app.name,
    body: app.summary,
    callout: `Ships a ${app.shareableArtifact} artifact.`
  };
}

export function buildSummaryBlock(summary: ExportableSummary): string {
  return [summary.title, ...summary.lines.map((line) => `- ${line}`)].join("\n");
}
