# Cambridge 15-20 single-word vocabulary acceptance

Date: 2027-01-02

The lexical generator now accepts one English token at a time. Whitespace phrases are excluded, proper names are excluded using corpus-wide lower-case evidence, and ordinary title-case words are normalised to the same lower-case key. Only local verified rows are emitted. Unknown words remain explicit unregistered records instead of receiving placeholder meanings.

## Coverage

- Candidate single-word occurrences: 32,803
- Verified local rows: 14,358
- Unregistered occurrences: 18,445
- Registered occurrence rate: 43.77%
- Unique candidate keys: 7,358
- Unique verified keys: 860
- Proper-name exclusions: 831
- Generated placeholder rows: 0

The four reported QA words use local rows. `area` means 地区 / 范围, `district` means 地区 / 行政区, `ceramics` means 陶瓷 / 陶艺, and `Children` shares the case-insensitive `children` row with 儿童 / 孩子们.

## Validation

- `node scripts/build_lexical_vocabulary.mjs` passed.
- `py -3 build.py` passed.
- Node tests passed 71/72. The remaining failure is the existing jsdom empty-selection assertion at `tests/translation.test.cjs:178`, where the fixture returns an `HTMLButtonElement` while the assertion expects `null`.
- Independent Chromium acceptance passed all 24 Cambridge 15-20 pages at 1440, 390 and 320 pixels. Each page translated a local verified single word with no placeholder meaning, no console or network errors, and no horizontal overflow. Evidence is in `audit/single-word-acceptance-2027-01-02/summary.json` and the per-page screenshots.

The public Site was not redeployed. Online v38 remains the rollback/current version until this change is reviewed and explicitly released.
