# Architecture

## Principles

- Local-first by default
- Shared TypeScript tooling across the portfolio
- Opt-in analytics only
- No mandatory backend in wave 1
- Each app must produce a shareable artifact or workflow result

## Monorepo

The workspace uses `pnpm` workspaces and `turbo` for orchestration.

- `apps/*` contains user-facing products.
- `packages/*` contains shared building blocks.

Dependency flow is one-way:

1. `shared-config`
2. `shared-types`
3. `shared-ui`, `shared-storage`, `shared-analytics`
4. `shared-shell`, `shared-marketing`
5. app workspaces

## App Order

The first implementation target is `apps/game-library-beautifier`. The other apps are scaffolded so future agents can proceed without redoing structure work.
