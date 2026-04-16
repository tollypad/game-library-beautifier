export const appIds = [
  "game-library-beautifier",
  "send-to-deck",
  "browser-sidebar",
  "obs-auditor",
  "hotkey-macros"
] as const;

export type AppId = (typeof appIds)[number];

export interface AppDescriptor {
  id: AppId;
  name: string;
  kind: "desktop" | "extension";
  status: "planned" | "scaffolded" | "in-progress" | "released";
  summary: string;
  shareableArtifact: string;
}

export interface ShareableArtifactDescriptor {
  appId: AppId;
  artifactType: "image" | "report" | "json" | "text" | "video";
  description: string;
}

export interface ExportableSummary {
  title: string;
  lines: string[];
}

export interface WorkspacePackageDescriptor {
  name: string;
  path: string;
  category: "app" | "package" | "docs" | "prompt";
}
