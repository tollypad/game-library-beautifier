export const obsAuditorModules = [
  "config-parser",
  "hardware-detector",
  "audit-engine",
  "report-formatter"
] as const;

export type ObsAuditorModule = (typeof obsAuditorModules)[number];
