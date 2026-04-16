export interface DesktopShellOptions {
  appName: string;
  section?: string;
}

export function buildWindowTitle(options: DesktopShellOptions): string {
  return options.section ? `${options.appName} · ${options.section}` : options.appName;
}

export function buildSettingsSections(): string[] {
  return ["general", "privacy", "exports"];
}
