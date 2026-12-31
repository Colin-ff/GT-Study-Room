# Full lexical Chromium acceptance

Date: 2026-12-31

Eight local built pages were checked at 1440x960, 390x844 and 320x760. Each run seeded a normal six-letter article word, translated it from the vocabulary panel, switched articles, checked the history control and captured console/network errors and scroll overflow. Cambridge 15 rows required context and Cambridge 16/17 rows required no context.

Result: PASS

See summary.json and the per-page JSON and PNG files for evidence.

`py -3 build.py` passed. `node --test tests/*.test.cjs` passed 73 of 74 tests. The one remaining failure is the pre-existing unsupported-book assertion at `tests/translation.test.cjs:175`, where `{ number: 2 }` uses the Cambridge 15 setup default and therefore exposes supported Test 2 translation controls.
