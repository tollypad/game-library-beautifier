export const hotkeyMacroModules = [
  "native-spike",
  "recorder",
  "playback",
  "template-library"
] as const;

export type HotkeyMacroModule = (typeof hotkeyMacroModules)[number];
