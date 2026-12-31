# Vocabulary coverage fix acceptance

Date: 2026-12-31

## Scope

This branch fixes the local Cambridge 15 GT Test 2 provider and legacy selection normalization. The live v35 release was not changed. Existing attempt, history, highlight, writing and notes storage keys were left untouched.

## Coverage

The 16 requested anchors now resolve locally with a valid part of speech, two common Chinese meanings and a contextual meaning. The set includes `client`, `clients`, `lorries`, `de-cluttering`, the hyphen-substring `cluttering`, `decorated`, `no-nonsense`, the hyphen-substring `nonsense`, `competitive`, `no-nonsense competitive pricing`, `organising`, `organising transport`, `van`, question text `vehicle`, title `Harvey's` and the legacy partial highlight `Harv` through the `Harvey's` alias. The automated provider assertion reports 16 resolved and 0 unregistered or skipped anchors.

`fix-provider-coverage.json` records the complete anchor status. No numeric or proper-name item was invented or silently dropped.

## Browser evidence

Chromium CDP against the local built page captured both Test 1 and Test 2 at 1440, 390 and 320 pixels.

- `fix-t1-1440.png`, `fix-t1-390.png`, `fix-t1-320.png`
- `fix-t2-1440.png`, `fix-t2-390.png`, `fix-t2-320.png`
- `fix-browser-evidence.json`

The selection translator returned the contextual definition for `Consumer` and `client`. The vocabulary sidebar rendered a seeded row and retained its note. Yellow, green and all translation menu entries were present. `scrollWidth` equalled or stayed below the viewport at all six sizes and browser console error count was zero.

## Tests

- `node --test tests/*.test.cjs` — 68 passed, 1 failed. The sole failure is the pre-existing unsupported-book assertion at `tests/translation.test.cjs:175` expecting hidden `#translate-word` for book 14/18/20.
- `py -3 build.py` — passed.
- `npm.cmd test` could not run its `python3` shell step on Windows because `python3` is unavailable. The Node suite and `py -3 build.py` were run separately.

## Known limitations

The old online audit in `AUDIT.md` and `audit.json` describes release 22ea89a5 before this local fix. This branch has not been merged or published, so online pages still require a later deployment before the new provider coverage is visible.
