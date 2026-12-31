# Franconomo - Foolproof Metronome

## Project
- **Name:** franconomo
- **Version:** 1.0.3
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
