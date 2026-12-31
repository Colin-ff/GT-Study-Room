# Cambridge 15 T1/T2 vocabulary coverage expansion

Date: 2026-12-31
Branch: `Colin-ff/reading-vocabulary-v2`

## Inventory and coverage

`inventory.json` inventories all five reading passages and all 40 question texts for each of Cambridge 15 Test 1 and Test 2. It records article blocks, question counts, character counts and distinct lexical token counts per passage. `inventory-books-15-17.json` separately records the current source inventory for Cambridge 15 T1-T4 and Cambridge 16-17 T1-T4 so later expansion can be audited without mixing datasets.

The provider now has a precompiled normalized index per passage. Cambridge 15 Test 1 review phrase coverage is in `frontend/data/test1-coverage.js`, and Test 2 coverage remains in `frontend/data/vocabulary-coverage.js` plus `sample-translations.js`. All 40 review rows in each of T1 and T2 resolve through `sampleProvider` with valid part of speech, two Chinese meanings and contextual meaning, for 80 source-to-paraphrase anchors. The existing marked-span fixture has 17 marked spans, 16 provider rows and one explicit numeric skip (`120`). No whole sentence was added to synonym mappings.

## Browser acceptance

`browser-capture.cjs` opened all ten local reading pages in Chromium through CDP, selected one real source phrase per passage, translated the yellow mark through the batch menu, and captured 1440, 390 and 320 pixel views. The result is 30 screenshots named `t{test}-p{passage}-{viewport}.png` plus per-page JSON and `browser-evidence.json`. All ten pages reported `已翻译 1/1`, exposed yellow, green and all translation menu entries, had zero console or logged network errors, and had `scrollWidth` at or below `innerWidth` for every viewport.

## Tests and performance

- `node --test tests/*.test.cjs` — 70 passed, 1 failed. The sole failure is the pre-existing unsupported-book assertion at `tests/translation.test.cjs:175` expecting hidden `#translate-word` for unsupported books.
- `py -3 build.py` — passed.
- Indexed provider test — 10,000 lookups completed in 26.4 ms in the Node run, below the 1 second guard.

## Scope boundary

The branch changes only local provider data, indexing, tests and audit evidence. Cambridge 15 Test 3/Test 4 and Cambridge 16/17 provider rows are not yet added because no verified local marked-span list or approved Chinese meanings exist for those books, so no entries were invented and no release was performed.
