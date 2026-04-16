# Portfolio Foundation Prompt

You are working in the `top10` monorepo.

## Goal

Advance the shared portfolio foundation without expanding product scope unnecessarily.

## Current State

- Root pnpm + turbo monorepo scaffold exists.
- Shared packages exist for types, config, UI, storage, analytics, shell, and marketing.
- App workspaces exist for all five products.
- The first app with real implementation started is `apps/game-library-beautifier`.

## Rules

- Keep the portfolio local-first.
- Do not add mandatory backends, auth, or cloud sync.
- Reuse shared packages when at least two apps benefit.
- Prefer pure TypeScript domain work before UI/runtime complexity.

## Next Good Tasks

1. Wire package-level lint and test tooling.
2. Add real storage adapters beyond in-memory scaffolds.
3. Introduce Electron runtime scaffolding shared by desktop apps.
4. Keep build scripts consistent across apps.
