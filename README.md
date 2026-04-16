# top10

A local-first portfolio workspace for five utility apps:

1. Game Library Metadata Fixer + Beautifier
2. Steam Deck Send-to-Deck Utility
3. Hierarchical Browser Sidebar with Folders
4. OBS Setup Auditor
5. Hotkey Macro Recorder with Templates

## Current Focus

The repository is scaffolded as a pnpm + Turbo TypeScript monorepo. The first implementation target is the Game Library app, with shared packages designed to support the rest of the portfolio.

## Workspace Layout

- `apps/` contains product apps.
- `packages/` contains shared internal packages.
- `docs/` contains architecture and development notes.
- `prompts/` contains context-efficient agent prompts for each app.

## Build Order

1. Game Library Beautifier
2. Send-to-Deck
3. Browser Sidebar
4. OBS Auditor
5. Hotkey Macros
