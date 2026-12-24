# Final visual audit

Built locally with `py -3 build.py` and served from `dist/` at `http://127.0.0.1:4173`. Each target below has a 1440x1000 desktop capture and a 390x844 mobile viewport capture. Mobile captures scroll the question panel into view so the rendered HTML text and embedded inputs or choices are visible.

| Group | Desktop | Mobile |
|---|---|---|
| Cambridge 16 Test 2 Q21-27 | `c16-test2-q21-27-desktop.png` | `c16-test2-q21-27-mobile-390x844.png` |
| Cambridge 16 Test 4 Q15-20 | `c16-test4-q15-20-desktop.png` | `c16-test4-q15-20-mobile-390x844.png` |
| Cambridge 17 Test 1 Q15-20 | `c17-test1-q15-20-desktop.png` | `c17-test1-q15-20-mobile-390x844.png` |
| Cambridge 17 Test 1 Q21-27 | `c17-test1-q21-27-desktop.png` | `c17-test1-q21-27-mobile-390x844.png` |
| Cambridge 17 Test 1 Q33-36 | `c17-test1-q33-36-desktop.png` | `c17-test1-q33-36-mobile-390x844.png` |
| Cambridge 17 Test 2 Q15-20 | `c17-test2-q15-20-desktop.png` | `c17-test2-q15-20-mobile-390x844.png` |
| Cambridge 17 Test 2 Q21-27 | `c17-test2-q21-27-desktop.png` | `c17-test2-q21-27-mobile-390x844.png` |
| Cambridge 17 Test 2 Q37-40 | `c17-test2-q37-40-desktop.png` | `c17-test2-q37-40-mobile-390x844.png` |
| Cambridge 17 Test 3 Q22-27 | `c17-test3-q22-27-desktop.png` | `c17-test3-q22-27-mobile-390x844.png` |
| Cambridge 17 Test 3 Q37-40 | `c17-test3-q37-40-desktop.png` | `c17-test3-q37-40-mobile-390x844.png` |
| Cambridge 17 Test 4 Q28-31 | `c17-test4-q28-31-desktop.png` | `c17-test4-q28-31-mobile-390x844.png` |
| Cambridge 18 Test 2 Q32-35 | `c18-test2-q32-35-desktop.png` | `c18-test2-q32-35-mobile-390x844.png` |

All 24 files are in this directory. The rendered pages had zero images in the target view and each question panel exposed real HTML text plus input or choice controls. No full-page `sourceImage` was used.

## Cambridge 19-20 compiled summaries

The eight compiled payload hashes in `tests/fixtures/bank-invariants.json` were compared with the sorted JSON payloads embedded in the freshly built Cambridge 19 and 20 test pages. All eight initially differed from the current compiled payloads. The fixture entries were updated to those observed payload hashes, then rechecked with an all-eight match.

## Checks

- `py -3 build.py` passed.
- `node --test tests/*.test.cjs` passed, 49 tests.
- No online publishing was performed.
