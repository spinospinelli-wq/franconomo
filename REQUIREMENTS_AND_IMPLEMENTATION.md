# Franconomo - Foolproof Metronome

## Project
- **Name:** franconomo
- **Version:** 1.0.10
- **Location:** /home/spinelli/projects/franconomo
- **GitHub repo:** https://github.com/spinospinelli-wq/franconomo (public)
- **Vercel:** Deployed under spinospinelli-wq as `https://franconomo.vercel.app`
- **Stack:** Angular 22.3.2, Tailwind CSS 4, standalone components, TypeScript
- **Target:** Smartphone webapp (iOS + Android) for elderly shortsighted users

## Requirements

| ID | Requirement | Status |
|----|-------------|--------|
| R1 | Metronome on/off with sound + screen flash on each beat | done |
| R2 | Large BPM display with direct numeric input | done |
| R3 | BPM increment/decrement in units (1) and tens (10) | done |
| R4 | 3/4 and 4/4 time signature mode | done |
| R5 | Training function: silent/no-flash for N random bars, then normal for M random bars; timing continues internally | done |
| R6 | Silent mode: user-defined number of on-bars and off-bars | done |
| R7 | Large numbers and large buttons for visually impaired users | done |
| R8 | Mobile-friendly (touch targets, viewport, no zoom, PWA meta tags) | done |
| R9 | BPM range 40-240 | done |
| R10 | Settings persisted (localStorage) | done |

## Implementation Plan (Steps)

1. **Step 1** - Scaffold Angular project + Tailwind + mobile PWA setup (done)
2. **Step 2** - Core metronome engine: on/off, sound (Web Audio API), screen flash, BPM timing loop
3. **Step 3** - BPM display, direct input, +/-1 and +/-10 step buttons
4. **Step 4** - 3/4 vs 4/4 time signature selector
5. **Step 5** - Training function (random silent/normal bar cycles)
6. **Step 6** - Silent mode (user-defined on/off bars)
7. **Step 7** - Persistence (localStorage) + polish (large UI, a11y)
8. **Step 8** - Build, lint, test locally
9. **Step 9** - Git init, commit, GitHub repo creation, push
10. **Step 10** - Vercel deployment

## Validation

Each step must be validated with the user before proceeding to the next.

## Release

Each git commit and push must be preceded by and increment of the release (third element of the semantic version).

## UI Improvements (v1.0.5)

- Repeatable tests added for MetronomeService (`src/app/metronome.service.spec.ts`, 26 tests) using Vitest + jsdom
- Version `1.0.3` shown to the right of the Franconomo label (`id="app-version"`)
- Deleted `metrica` and `battito` labels from the UI
- Beat counter moved to the right of the time signature selector (next to where `metrica` was)
- Every UI element has a meaningful `id` for reference:
  - `app-root`, `app-header`, `app-title`, `app-version`
  - `flash-overlay`
  - `transport-section`, `play-pause-button`
  - `bpm-section`, `bpm-display`
  - `bpm-controls-section`, `bpm-controls-grid`, `bpm-decrement-10`, `bpm-decrement-1`, `bpm-increment-1`, `bpm-increment-10`
  - `time-signature-section`, `time-signature-row`, `time-signature-selector`, `ts-3-4`, `ts-4-4`
  - `beat-indicator`, `beat-counter`, `current-bar-display`
  - `training-section`, `training-card`, `training-header`, `training-label`, `training-toggle`, `training-inputs`, `training-silent-field`, `training-silent-label`, `training-silent-input`, `training-normal-field`, `training-normal-label`, `training-normal-input`, `training-description`
  - `silent-section`, `silent-card`, `silent-header`, `silent-label`, `silent-toggle`, `silent-inputs`, `silent-on-field`, `silent-on-label`, `silent-on-input`, `silent-off-field`, `silent-off-label`, `silent-off-input`, `silent-description`
- Added `AGENTS.md` at repo root: new chats read `REQUIREMENTS_AND_IMPLEMENTATION.md` first

## UI Improvements (v1.0.9)

- Screen Wake Lock keeps the metronome sound active on smartphone when the screen goes dark; acquired on start, released on stop, re-acquired when the tab becomes visible again; gracefully ignored on unsupported browsers

## UI Improvements (v1.0.7)

- Merged `training-card` and `silent-card` into one `allenamento-card` (`id="allenamento-section"`)
- Two switches: `Allenamento` (main) and `Random`. Random toggle disabled (gray) when Allenamento off; clickable on/off when Allenamento on; does not auto-enable
- Random adds uniform ±100% offset (rounded, min 1) to bar counts when on
- Four inputs horizontally aligned (two per row): Battute normali, Battute silenziose
- `casuali` removed from labels
- Training starts with **normal bars** at start (not silent bars)
- Card border emerald + label emerald when Allenamento is on
- Allenamento toggle background emerald when on, slate when off
- Moved `current-bar-display` into bottom-right of `bpm-display`, removed "Battuta" label
- Replaced beat number with pie chart (3/4 or 4/4 slices), current beat colored, others black when stopped
- Turning Allenamento off while playing in silent mode switches immediately to normal mode
- Show randomized normal/silent bar counts in bottom-left of bpm meter when training+random

## UI Improvements (v1.0.10)

- Replaced favicon with a big green "F" icon (favicon.ico + favicon.svg)
