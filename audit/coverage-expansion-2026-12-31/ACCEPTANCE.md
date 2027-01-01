# Cambridge 15-17 lexical coverage acceptance

Date: 2026-12-31

`target-missing-terms.json` remains the historical 13,315-record inventory for Cambridge 15 Test 3/Test 4 and Cambridge 16-17 Tests 1-4. `lexical-coverage.json` records the expanded index for all twelve tests. It contains 24,406 article and question lexical records, 11,610 normalized unique entries, 5,421 verified-local rows and 18,985 deterministic local-generated rows. Pending and skipped entries are both zero.

`frontend/data/lexical-vocabulary.js` preserves original spelling, including proper names, plurals, possessives, hyphenated words, phrases and question terms. Every row has a part of speech, two Chinese meanings and a source marker. Cambridge 15 rows include article context. Cambridge 16-17 rows omit context. `verified-local` marks rows resolved from local review or vocabulary data. `local-generated` marks deterministic local fallback senses for tokens without an existing row.

`frontend/data/sample-translations.js` builds precompiled per-test/per-passage Maps. Lookup does not scan the complete lexical inventory on each selection. `tests/vocabulary-coverage.test.cjs` checks all lexical rows, source markers, context policy, article switching and 10,000 indexed lookups.

## Validation

- `py -3 build.py` passed.
- `node --test tests/vocabulary-coverage.test.cjs` passed, including full lexical coverage and performance assertions.
- Existing `tests/translation.test.cjs` keeps one unrelated unsupported-book assertion failure at line 175. The prior test expected no translation controls for `{ number: 2 }` while its setup defaults to Cambridge 15, where Test 2 is supported.
- No merge or deployment was performed.
