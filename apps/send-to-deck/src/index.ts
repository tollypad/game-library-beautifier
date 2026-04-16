export const sendToDeckModules = [
  "device-config",
  "authentication",
  "transfer-queue",
  "destination-mapping"
] as const;

export type SendToDeckModule = (typeof sendToDeckModules)[number];
