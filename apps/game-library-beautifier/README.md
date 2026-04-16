# Game Library Metadata Fixer + Beautifier

The first shipping app in the portfolio. This workspace starts with the core domain modules needed to:

- identify Steam-installed apps
- define artwork candidate inputs
- rank metadata choices
- generate exportable before/after summaries

It now also includes a headless workflow CLI that can:

- scan Steam libraries
- look up SteamGridDB artwork with persistent local caching
- rank and select replacement candidates
- plan, stage, and optionally apply artwork changes with backup and restore safety
- export a JSON workflow artifact for later UI work or agent handoff

There is also now a minimal Electron desktop shell. It is intentionally lightweight and currently acts as a runtime wrapper around the existing domain and CLI work rather than a full interactive UI.

The Electron and React runtime shell is deferred until the shared desktop shell is wired.

## Workflow CLI

Dry-run mode is the default. The CLI stages downloads and reports planned replacements, but it does not copy anything into Steam unless both `--apply` and `--confirm-apply` are provided.

Requirements:

- `STEAMGRIDDB_API_KEY` must be set in the environment
- explicit paths for Steam userdata, backup root, and staging root

Help:

```bash
npx -y corepack pnpm --filter @top10/game-library-beautifier workflow:steam-artwork --help
```

Dry-run example:

```bash
STEAMGRIDDB_API_KEY=your_key_here \
npx -y corepack pnpm --filter @top10/game-library-beautifier workflow:steam-artwork -- \
	--steam-userdata-root "/Users/you/Library/Application Support/Steam/userdata" \
	--steam-user-id 123456789 \
	--backup-root "/tmp/top10-steam-backups" \
	--staging-root "/tmp/top10-steam-staging" \
	--kinds grid,hero \
	--json-output "/tmp/top10-steam-staging/workflow.json"
```

Apply example:

```bash
STEAMGRIDDB_API_KEY=your_key_here \
npx -y corepack pnpm --filter @top10/game-library-beautifier workflow:steam-artwork -- \
	--steam-userdata-root "/Users/you/Library/Application Support/Steam/userdata" \
	--steam-user-id 123456789 \
	--backup-root "/tmp/top10-steam-backups" \
	--staging-root "/tmp/top10-steam-staging" \
	--app-ids 570,730 \
	--apply \
	--confirm-apply
```

## Desktop Shell

Start the minimal Electron shell:

```bash
npx -y corepack pnpm --filter @top10/game-library-beautifier dev
```

Build production bundles for packaging:

```bash
npx -y corepack pnpm --filter @top10/game-library-beautifier build
```

Generate desktop icons from the source SVG:

```bash
npx -y corepack pnpm --filter @top10/game-library-beautifier build:icons
```

Create a local unpacked package preview:

```bash
npx -y corepack pnpm --filter @top10/game-library-beautifier pack
```

Create native release artifacts on the current host OS:

```bash
npx -y corepack pnpm --filter @top10/game-library-beautifier dist
```

Write checksums for generated release artifacts:

```bash
npx -y corepack pnpm --filter @top10/game-library-beautifier release:checksums
```

Current shell scope:

- opens a real Electron window
- uses a sandboxed preload bridge with runtime metadata, local desktop settings, and workflow invocation
- separates dry-run review from the final apply action in the desktop shell
- persists local workflow defaults and a saved SteamGridDB API key in the app data directory
- opens native Electron pickers for userdata, backup, staging, libraryfolders, and JSON export paths
- renders workflow summaries and per-game review results directly in the desktop shell
- suggests common Steam paths and local backup/staging defaults on first run
- shows selected candidate metadata, failure badges, and planned/staged/applied status per game
- makes dry-run versus apply state explicit with confirmation gating and live override-count hints
- persists workflow draft fields and the most recent review session locally so candidate selections survive shell restarts

Current shell limitations:

- progress feedback is still lightweight for longer workflow runs
- saved review state is local-only and does not yet support explicit export/import or named sessions

Security status:

- `pnpm audit` reports no known production or development dependency vulnerabilities
- Electron now runs with `contextIsolation: true`, `nodeIntegration: false`, and `sandbox: true`
- workflow file mutations remain gated behind explicit review, confirmation, path validation, and backup creation

Release notes:

- local packaging is configured through Electron Builder and writes artifacts to `apps/game-library-beautifier/release`
- desktop icons are generated from `apps/game-library-beautifier/resources/app-icon.svg`
- macOS, Windows, and Linux artifacts are intended to be produced on native GitHub Actions runners via the release workflow
- `SHA256SUMS.txt` is generated for packaged artifacts so uploaded binaries can be verified after download
- CI can optionally pick up signing and notarization secrets through `CSC_LINK`, `CSC_KEY_PASSWORD`, `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, and `APPLE_TEAM_ID`
- without those secrets, generated desktop builds remain unsigned and macOS notarization is skipped

See the full release checklist and upload/testing runbook in [docs/RELEASE.md](/Users/jonbowen/top10/docs/RELEASE.md).
