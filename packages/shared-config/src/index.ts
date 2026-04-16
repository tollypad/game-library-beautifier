import type { AppDescriptor } from "@top10/shared-types";

export const workspaceName = "top10-portfolio";
export const workspaceVersion = "0.1.0";

export const portfolioApps: AppDescriptor[] = [
  {
    id: "game-library-beautifier",
    name: "Game Library Metadata Fixer + Beautifier",
    kind: "desktop",
    status: "in-progress",
    summary: "Clean up Steam artwork and export before/after comparisons.",
    shareableArtifact: "before-after-grid"
  },
  {
    id: "send-to-deck",
    name: "Steam Deck Send-to-Deck Utility",
    kind: "desktop",
    status: "scaffolded",
    summary: "Move files from a desktop to a Steam Deck over the local network.",
    shareableArtifact: "transfer-summary"
  },
  {
    id: "browser-sidebar",
    name: "Hierarchical Browser Sidebar with Folders",
    kind: "extension",
    status: "scaffolded",
    summary: "Organize tabs into a folder tree with fast search and export.",
    shareableArtifact: "sidebar-layout"
  },
  {
    id: "obs-auditor",
    name: "OBS Setup Auditor",
    kind: "desktop",
    status: "scaffolded",
    summary: "Audit OBS settings and export a prioritized improvement report.",
    shareableArtifact: "audit-report"
  },
  {
    id: "hotkey-macros",
    name: "Hotkey Macro Recorder with Templates",
    kind: "desktop",
    status: "scaffolded",
    summary: "Record, edit, and replay local input automations with safety guards.",
    shareableArtifact: "macro-template"
  }
];
