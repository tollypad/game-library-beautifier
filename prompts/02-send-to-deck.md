# Send-to-Deck Prompt

## Goal

Build a local-network desktop utility that transfers files from a desktop to a Steam Deck over SSH or SFTP.

## MVP

- Deck connection profiles
- local network only
- transfer queue with retries
- destination presets
- clear progress and error states

## Exclusions

- internet relay
- cloud sync
- always-on daemon
- account system

## Suggested First Tasks

1. Define connection and transfer domain types.
2. Build a queue state machine.
3. Add SSH credential validation flow.
4. Add filesystem source selection helpers.
