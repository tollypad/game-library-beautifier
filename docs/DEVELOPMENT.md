# Development

## Tooling

- Package manager: `pnpm`
- Workspace orchestrator: `turbo`
- Language: `TypeScript`
- Desktop runtime: `Electron`
- Extension target: Chromium Manifest V3

## Initial Setup

1. Install dependencies with `npx -y corepack pnpm install`.
2. Run `npx -y corepack pnpm typecheck` to validate workspace wiring.
3. Start the first app once its runtime dependencies are installed and its dev script is wired.

## Desktop Releases

- The Game Library Beautifier Electron app can be bundled with `npx -y corepack pnpm --filter @top10/game-library-beautifier build`.
- Local packaging on the current OS is available with `npx -y corepack pnpm --filter @top10/game-library-beautifier dist`.
- Cross-platform release artifacts for macOS, Windows, and Linux are produced through GitHub Actions on native runners rather than cross-compiling from one workstation.

## Working Style

- Keep app logic local-first.
- Add shared abstractions only when at least two apps can use them.
- Prefer explicit module boundaries over clever shared magic.
- Treat exports, reports, and screenshot generation as product features rather than marketing afterthoughts.
