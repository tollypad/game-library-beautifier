export const browserSidebarModules = [
  "background",
  "sidepanel",
  "tree-state",
  "indexeddb-storage"
] as const;

export type BrowserSidebarModule = (typeof browserSidebarModules)[number];
