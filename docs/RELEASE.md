# Release Guide

This guide covers how to build, verify, upload, and smoke-test the Game Library Beautifier desktop app.

## Recommended Distribution Channel

Use GitHub Releases as the primary distribution channel.

Why:

- it fits native desktop binaries well
- it works for macOS, Windows, and Linux artifacts in one place
- it supports release notes, checksums, and versioned downloads
- it matches the existing GitHub Actions release workflow already in this repo

Optional secondary channels after GitHub Releases:

- itch.io for a simpler consumer-facing download page
- direct website downloads only after you have signed builds and checksum verification in place

## Before You Build

1. Make sure the app version in [apps/game-library-beautifier/package.json](/Users/jonbowen/top10/apps/game-library-beautifier/package.json) is the version you want to ship.
2. Make sure dependencies are installed with `npx -y corepack pnpm install`.
3. Run local validation:

```bash
npx -y corepack pnpm --filter @top10/game-library-beautifier test
npx -y corepack pnpm --filter @top10/game-library-beautifier typecheck
npx -y corepack pnpm --filter @top10/game-library-beautifier build
```

4. If you are shipping macOS signed/notarized builds, configure these GitHub secrets first:
   `CSC_LINK`, `CSC_KEY_PASSWORD`, `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`.

## Local Smoke Test Before Upload

On macOS:

1. Build a local release artifact:

```bash
npx -y corepack pnpm --filter @top10/game-library-beautifier dist:mac
```

2. Open the unpacked app or install the DMG.
3. Verify these basics:
   - the app launches
   - the custom app icon appears in Finder and the dock
   - settings save and reload
   - a dry run works without mutating Steam artwork
   - apply remains blocked until confirmation is checked
   - review state restores after closing and reopening the app
4. Inspect [apps/game-library-beautifier/release](/Users/jonbowen/top10/apps/game-library-beautifier/release) and confirm `SHA256SUMS.txt` exists.

## Building Release Artifacts

### Preferred: GitHub Actions

This is the correct path for multi-platform builds.

1. Commit and push your current branch.
2. Create a tag using the existing workflow trigger format:

```bash
git tag game-library-beautifier-v0.1.0
git push origin game-library-beautifier-v0.1.0
```

3. Or trigger the workflow manually from the Actions tab:
   [release-game-library-beautifier.yml](/Users/jonbowen/top10/.github/workflows/release-game-library-beautifier.yml)
4. Wait for the matrix jobs to finish for macOS, Windows, and Linux.
5. Download the uploaded artifacts from the workflow run.

### Local Host Build

Use this only for the OS you are currently on.

```bash
npx -y corepack pnpm --filter @top10/game-library-beautifier dist
```

That writes artifacts into [apps/game-library-beautifier/release](/Users/jonbowen/top10/apps/game-library-beautifier/release).

## What To Upload

For GitHub Releases, upload:

- macOS: `.dmg`, `.zip`, and related `.blockmap` files if you want delta/update metadata later
- Windows: `.exe`, portable `.exe`, and related `.blockmap` files
- Linux: `.AppImage` and `.tar.gz`
- `SHA256SUMS.txt`

Do not upload unpacked app directories unless you specifically need them for debugging.

## How To Create The GitHub Release

1. Open your repository on GitHub.
2. Go to Releases.
3. Create a new release from the tag you built.
4. Title it clearly, for example `Game Library Beautifier v0.1.0`.
5. Upload the platform artifacts plus `SHA256SUMS.txt`.
6. In the release notes, include:
   - supported platforms
   - whether the builds are signed or unsigned
   - a short install note for macOS Gatekeeper if still unsigned
   - major user-facing changes
   - known limitations

## How To Verify Uploaded Files

After upload, download one artifact back from GitHub and compare it against the checksum file.

On macOS or Linux:

```bash
shasum -a 256 -c SHA256SUMS.txt
```

On Windows PowerShell:

```powershell
Get-FileHash .\Game\ Library\ Beautifier-0.1.0-windows-x64.exe -Algorithm SHA256
```

Compare the output hash with the corresponding line in `SHA256SUMS.txt`.

## Platform Test Checklist

### macOS

1. Install from the DMG.
2. Launch the app from Applications.
3. Confirm the icon is correct.
4. Run one dry run and one confirmed apply against a controlled Steam test account or backed-up userdata copy.
5. If signed and notarized, verify Gatekeeper does not warn unexpectedly.

### Windows

1. Install the NSIS build or run the portable `.exe`.
2. Confirm SmartScreen behavior matches your signing state.
3. Verify launch, settings persistence, dry run, and confirmed apply.
4. Verify paths with spaces work correctly.

### Linux

1. Run the AppImage on a clean test machine or VM.
2. Verify launch permissions and icon presence.
3. Verify dry run, confirmed apply, and local settings persistence.

## Suggested Order Of Operations

1. Run local validation.
2. Trigger the GitHub Actions release workflow.
3. Download artifacts from the workflow.
4. Smoke-test one artifact per platform.
5. Verify checksums.
6. Publish a GitHub Release.
7. Optionally mirror the same artifacts to itch.io.