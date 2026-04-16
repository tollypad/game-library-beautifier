export const gameLibraryPickPathChannel = "game-library:pick-path";

export type GameLibraryPathPickerKind = "directory" | "file" | "save-json";

export interface GameLibraryPickPathRequest {
  kind: GameLibraryPathPickerKind;
  title?: string;
  defaultPath?: string;
}

export interface GameLibraryPickPathResponse {
  canceled: boolean;
  path?: string;
}