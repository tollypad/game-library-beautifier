# OBS Auditor Prompt

## Goal

Build a local desktop utility that reads OBS configuration, audits it with explicit rules, and exports a prioritized report.

## MVP

- config parser
- hardware detection with questionnaire fallback
- rule engine
- report formatter
- exportable summary

## Exclusions

- live monitoring
- automatic config rewriting
- plugin downloads
- streaming platform integrations
- AI-generated advice

## Suggested First Tasks

1. Define OBS config and audit report types.
2. Build parser fixtures from sample configs.
3. Implement first 5-7 high-confidence rules.
4. Add report export helpers.
