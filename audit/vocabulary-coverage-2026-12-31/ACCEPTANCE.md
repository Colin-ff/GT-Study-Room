# Cambridge 15 T1/T2 vocabulary and synonym repair acceptance

Date: 2026-12-31

## Coverage inventory

`marked-spans.json` records the local yellow/green QA highlight fixtures and all 40 review anchors for each of Cambridge 15 GT Test 1 and Test 2. The inventory contains 17 marked spans, with 16 resolved by the local provider and one numeric selection (`120`) retained under the existing numeric-skip rule. No unregistered non-numeric marked span remains. The review inventory contains 160 source/paraphrase rows, 40 per test, ordered by question number and passage.

Provider rows contain a part of speech, two Chinese meanings, and a passage-specific context meaning. Existing vocabulary records, attempts, history, and manual notes remain stored under the same keys. No online translation service or invented fallback sense was used.

## Synonym rules

Built-in and manual synonym rows share `[question, source, paraphrase, note]`. Both sides must be a bounded word or phrase of at most eight words without sentence punctuation, line breaks, or answer placeholders. Full-sentence rows were replaced with short source-to-paraphrase mappings such as `heavy-duty locks and keys → extra charge` and `well-defined objectives → clear objectives`. Manual additions containing a sentence are rejected before storage.

## Automated checks

- `node --test tests/vocabulary-coverage.test.cjs` passed 3 tests.
- Full `node --test tests/*.test.cjs` completed with 67 passes and one known existing failure at `tests/translation.test.cjs:175`, where unsupported books still render a hidden `#translate-word` button.
- `py -3 build.py` passed with exit code 0.

## Browser evidence

Chromium CDP acceptance opened the local built Cambridge 15 GT Test 2 page at 1440x960, 390x844, and 320x760. Coverage count was 17 marked spans, 16 provider-resolved and zero unregistered non-numeric items. The vocabulary panel retained ordering, notes and seeded history, six passage-0 synonym rows contained no full sentences, manual synonym storage used the same four-field shape, and document/body widths matched the viewport at all three sizes. Console and network error counts were zero. Screenshots and assertions are in `screenshots/desktop-entries.png`, `screenshots/desktop-synonym.png`, `screenshots/mobile-390.png`, `screenshots/mobile-320.png`, and `screenshots/browser-evidence.json`.

## Remaining audit note

The repository contains only the local QA highlight fixtures. User-specific browser records are preserved and are not overwritten. Any future user highlight absent from the fixture inventory is reported as unregistered until its exact source span and context are supplied.
