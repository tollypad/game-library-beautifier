# Hotkey Macros Prompt

## Goal

Build a macOS-first macro recorder that captures input safely, supports editing, and replays macros with clear abort controls.

## MVP

- native event spike first
- keystroke and mouse recording
- editable step list
- playback with delays
- global hotkey trigger
- small template library
- safety abort

## Exclusions

- OCR
- image recognition
- branching or loops
- browser automation
- cloud sync
- marketplace sharing

## Suggested First Tasks

1. Validate Quartz event recording and playback in isolation.
2. Model macro step data and persistence format.
3. Design safety interlocks before any advanced UI.
4. Keep analytics free of macro content.
