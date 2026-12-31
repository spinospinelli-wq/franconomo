# Franconomo - Agent Instructions

## Start here

On every new session, read `REQUIREMENTS_AND_IMPLEMENTATION.md` first. It contains the project requirements, implementation status, UI element IDs, and release rules.

## Release rule

Before any git commit and push, increment the third element of the semantic version (patch) in:
- `package.json` (`version`)
- `REQUIREMENTS_AND_IMPLEMENTATION.md` (Project > Version)
- `src/app/app.html` (`#app-version` text)

Then update the "UI Improvements" section of `REQUIREMENTS_AND_IMPLEMENTATION.md` with a summary of the change.

## Stack

Angular 22.3.2, Tailwind CSS 4, standalone components, TypeScript, Vitest + jsdom for tests.

## Key files

- `src/app/app.ts` - component logic
- `src/app/app.html` - template (all UI elements have `id` attributes)
- `src/app/app.css` - flash animations
- `src/app/metronome.service.ts` - metronome engine + localStorage persistence
- `src/app/metronome.service.spec.ts` - 26 repeatable tests (`npm test`)
- `vitest.config.ts` - Vitest config

## Commands

- `npm test` - run Vitest
- `npm run build` - production build

## Clarification policy

When a request is ambiguous, ask for clarification before implementing.

## IMPORTANT
- ALWAYS ask for user verification before committing and pushing.
