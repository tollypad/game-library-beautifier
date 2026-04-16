# Steam Core Modules

This folder contains pure TypeScript modules for the first app's Steam-specific domain logic.

Current slices implemented:

- parse `libraryfolders.vdf`
- discover Steam library roots and manifest file names
- parse appmanifest ACF files into installed game records
- build installation paths and exportable discovery summaries

These modules are intentionally UI-agnostic so future agents can add tests and an Electron shell around them without refactoring the domain layer.
