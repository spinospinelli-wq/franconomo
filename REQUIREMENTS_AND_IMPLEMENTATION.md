# Franconomo - Foolproof Metronome

## Project
- **Name:** franconomo
- **Version:** 1.0.14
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
| C001 | Beat indicator moved inside play-pause button | done |
| C002 | Subdivisions button in place of beat indicator | done |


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

## UI Improvements (v1.0.11)

- Moved beat indicator (pie chart) inside play-pause button

## UI Improvements (v1.0.12)

- Added subdivisions button (quarter / two eighths / triplet) cycling on click in the time signature row
- Subdivisions add quieter off-beat clicks: midpoint for two eighths, 2/3 of the beat for the triplet
- C002 implemented in MetronomeService (`subdivision` signal + `cycleSubdivision`, off-beat scheduled via audio delay)
- Fixed off-beat scheduling: beat interval is converted from milliseconds to seconds before being passed to the AudioContext
- Time signature and subdivision controls share one row, with the note centered within the subdivision button

## UI Improvements (v1.0.13)

- Subdivision icons replaced with inline SVG notes (Unicode glyphs were rendering small/off-center); each SVG is tuned so its ink is centered in the button
- Two-eighths icon now shows two flagged eighth notes (was quarter+eighth)
- Triplet icon enlarged (56px, larger "3")

## C001 - Replacement of beat indicator

Move the beat-indicator within the `play-pause-button`. 

## C002 - Subdivisions

In the place left by the beat-indicator, introduce a button diplaying by defalus a single quarter note, after a click two eight notes, after another click a quarter and a eigth with a triplet symbol above, after a further click the original quarter note. Behaviour is as follows:
- quarter note: exactly as now
- two eigths: like now, but there is a less loud click on the eigth node between the quarters, subdividing the time interval in two equal intervals 
- triplet group: like now, but a less loud click at 2/3 of the time between quarters

## c003 - beat indicator

For 4/4 , the colours should be 
 1 => red
 2 => pale blue
 3 => yellow
 4 => pale green
 

## UI Improvements (v1.0.14)

- Beat indicator uses per-beat colours: 4/4 is red, #5274c5, #dc6a44, #1d6f34; 3/4 uses the first three

## Known bugs

- b001: the `currrent-bar-display` overflows outside the area of `bpm-display`. Same fate to the unnamed div (name it!) that displays the random variations