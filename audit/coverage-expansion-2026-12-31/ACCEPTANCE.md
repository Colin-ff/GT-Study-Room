# Cambridge 15-20 single-word vocabulary acceptance

Date: 2027-01-02

The lexical generator now accepts one English token at a time. Whitespace phrases are excluded, proper names are excluded using corpus-wide lower-case evidence, and ordinary title-case words are normalised to the same lower-case key. Only local verified rows are emitted. Regular plurals, third-person forms, past forms and `-ing` forms reuse an existing verified base row when the base is unambiguous. Unknown or irregular words remain explicit unregistered records instead of receiving placeholder meanings.

## Coverage

- Candidate single-word occurrences: 32,782
- Verified local rows: 15,442
- Unregistered occurrences: 17,340
- Registered occurrence rate: 47.11%
- Derived family rows: 1,084 across 308 unique word forms
- Unique candidate keys: 7,355
- Unique verified keys: 1,168
- Proper-name exclusions: 830
- Generated placeholder rows: 0

The four reported QA words use local rows. `area` means 地区 / 范围, `district` means 地区 / 行政区, `ceramics` means 陶瓷 / 陶艺, and `Children` shares the case-insensitive `children` row with 儿童 / 孩子们.

## Validation

- `node scripts/build_lexical_vocabulary.mjs` passed.
- `py -3 build.py` passed.
- Node tests passed 72/73. The remaining failure is the existing jsdom empty-selection assertion at `tests/translation.test.cjs:178`, where the fixture returns an `HTMLButtonElement` while the assertion expects `null`.
- Independent Chromium acceptance passed all 24 Cambridge 15-20 pages at 1440, 390 and 320 pixels. Each page translated a local verified single word with no placeholder meaning, no console or network errors, and no horizontal overflow. Evidence is in `audit/single-word-acceptance-2027-01-02/summary.json` and the per-page screenshots.

This morphology change has not been redeployed. The existing public Site remains the prior v40 deployment until this change is reviewed and explicitly released.
