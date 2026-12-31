# Cambridge 15 T3/T4 and Cambridge 16/17 inventory audit

Date: 2026-12-31
Branch: `Colin-ff/reading-vocabulary-v2`

## Inventory

`target-inventory.json` covers Cambridge 15 Test 3 and Test 4 plus Cambridge 16 and 17 Tests 1-4. It records every reading passage, article block count, question count, article/question character counts, lexical token counts and the absence of recorded yellow/green spans in this checkout.

`target-missing-terms.json` is the complete article/question lexical inventory for those ten tests. It contains 13,315 unregistered term records with book, test, passage, location and reason. Every record is marked unregistered because this branch has no verified local provider row or source-backed Chinese meanings for these books.

## Historical inventory note

The initial inventory commit recorded 13,315 lexical tokens as unregistered because no provider data existed at that point. That file is retained as an audit trail. The implementation below resolves the verified review-term subset without guessing the remaining lexical inventory.

## Provider expansion implementation

The generated local module `frontend/data/expanded-vocabulary.js` now indexes the verified `bank/reviews` term maps for Cambridge 15 Tests 3–4 and Cambridge 16–17 Tests 1–4. It contains 236 review-term rows across 10 new test keys. Cambridge 15 rows include the review `passageSummary` as `context`; Cambridge 16–17 rows intentionally return only `pos` and two verified Chinese meaning strings, with no context field. The provider keeps precompiled per-test/per-passage Maps and supports article switching without scanning the full bank.

`provider-coverage.json` records each test, passage, term count and context policy. The original `target-missing-terms.json` remains unchanged as the complete lexical inventory. It still records 13,315 article/question tokens without a source-backed local definition. Those terms remain explicit unresolved items and were not guessed.

Validation added to `tests/vocabulary-coverage.test.cjs` checks all 12 test keys, every generated review term, Cambridge 15 context inclusion, Cambridge 16/17 context omission, and 10,000 indexed lookups. Chromium CDP acceptance is recorded in `browser-evidence.json` with 50 passage runs across the ten test keys. Each run exercised 1440, 390 and 320 pixel viewports, the yellow/green/all menu labels, vocabulary row rendering, and document/body overflow. No console errors were recorded and all 50 runs had scroll widths within their viewport. The capture seeded 37 review phrases that occur verbatim in the source text. Thirteen selected review terms were absent as exact contiguous source strings or depended on a different inflection, so those runs remain explicit missing/seed-false evidence rather than fabricated matches. Unresolved lexical tokens remain listed in `target-missing-terms.json` and are intentionally reported rather than assigned invented meanings.
## Test results

- `py -3 build.py` passed.
- `node --test tests/*.test.cjs` completed with 72 passing and 1 existing failure at `tests/translation.test.cjs:175` for the unsupported-book hidden `#translate-word` assertion. The failure is outside this expansion and was left unchanged.
- `py -3 -m unittest discover -s tests` retained the known Windows CP1252 fixture decode failures and prepare-sites source-blob mismatch caused by the dirty, uncommitted source checkout. These are recorded in `python-test.log` and were not treated as product regressions.

No merge or deployment was performed.