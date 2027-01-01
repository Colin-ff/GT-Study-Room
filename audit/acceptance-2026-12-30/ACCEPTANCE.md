# Cambridge 15 GT Test 2 vocabulary acceptance

Date: 2026-12-30
Target: `http://127.0.0.1:41763/tests/cambridge-15-gt/test-2.html`

## Scope

The source data contains five reading passages, seven question groups, and 40 questions. `reviewPairs("cambridge-15-gt/test-2", passage)` returns question IDs 1 through 40 in order. The source and prompt for every pair were checked against the passage blocks and the question text, options, worksheets, choice labels, or structured table cells. `sampleProvider` supports Cambridge 15 Test 2 and the QA anchors cover both article and question selections in every passage.

The checked local anchors were `Heavy-duty locks and keys`, `share a storage unit`, `horse-drawn fire engines`, `heroic achievement`, `carbon-monoxide poisoning`, `sewage`, `end-of-the-day review`, `well-defined objectives`, `Paso Pacifico's`, and `flatback turtle`. Each returned two meanings and a passage-context definition. No network translation service was used.

## Chromium evidence

Independent Chromium pages were opened at 1440x960, 390x844, and 320x760. Each page verified the Harvey's Storage heading, article and question selections, yellow and green highlighting, the Vocabulary panel, the `黄色高亮`, `绿色高亮`, and `全部高亮` menu entries, translation order, and a translated result of `已保存 2 词 · 已翻译 2/2`. The floating selection toolbar retained the yellow and green buttons, icon-only eraser, translation, and collect controls. The eraser SVG button has no visible text.

| Viewport | document scrollWidth | body scrollWidth | innerWidth | Console errors | Screenshot |
| --- | ---: | ---: | ---: | ---: | --- |
| 1440x960 | 1440 | 1440 | 1440 | 0 | `1440-t2-reading.png` |
| 390x844 | 390 | 390 | 390 | 0 | `390-t2-reading.png` |
| 320x760 | 320 | 320 | 320 | 0 | `320-t2-reading.png` |

`browser-results.json` contains the DOM assertions and selected words. `1440-t2-menu.png` shows the three-item translation menu open. `1440-t2-review.png` and `review-results.json` cover submitted mock review. The review panel showed six ordered Test 2 synonym rows for Q1–Q6, and a manual `manual T2 phrase` entry was appended at the end of the word list with the note `手动追加`.

## Automated checks

- `node --test tests/*.test.cjs` ran 65 tests with 64 passing.
- The one failure is the existing `tests/translation.test.cjs:175` assertion for unsupported books. The current redesigned page still contains a hidden `#translate-word` button, while that assertion expects the element to be absent. This was left unchanged because it is unrelated to Cambridge 15 Test 2.
- `py -3 build.py` passed.
- `git diff --check` passed.

Initial browser evidence was captured before publication. The published release and live-domain evidence are recorded below.

## Published release evidence

PR #8 (`https://github.com/Colin-ff/GT-Study-Room/pull/8`) was merged to GitHub `main` as `ac842e20e0157cb1101a5d5cb712a7231aaba4c6`. The accepted tree is `d3a4b084665be5c0e906344a32d7e5cd09ac8fa4`.

The existing public Site `appgprj_6af0787902b48191bef2affe3263798b` retained its audience and domain. Previous Site version 33 was `563f5902c19a7a73d1a1fbb6b5408fbb5bc3707b` and remains available for rollback. Version 34 was saved from the prepared Site mirror commit `fc5512c1b182a0a8ab351f372ae399480b8b7ab8`, with archive SHA-256 `e9845aeef2e211043231616faed7c38d7c1d444c8d6a7d3dc08b17c8f710a22a`, and deployed successfully as deployment `appgdep_6b34fd9023408191a10f0eff6e35c337`.

`https://gstudyroom.space/release.json` returns HTTP 200 and records GitHub merge commit `ac842e20e0157cb1101a5d5cb712a7231aaba4c6` and the accepted tree above. Live Chromium verification used `https://gstudyroom.space/tests/cambridge-15-gt/test-2.html?mode=reading` at 1440x960 and 390x844, with an additional 320x760 overflow check. The live page retained the Vocabulary panel, yellow/green/all translation menu, ordered entries and synonym rows, icon-only eraser, question jump to `q1`, and the seeded attempt record byte-for-byte. Live screenshots and assertions are in `live/desktop-entries.png`, `live/desktop-synonym.png`, `live/mobile-390.png`, `live/mobile-320.png`, and `live/browser-evidence.json`; console and network errors were zero.

The source helper initially hit a transient Schannel early EOF while syncing, then succeeded with a renewed credential and HTTP/1.1. The unrelated unsupported-book hidden `#translate-word` test failure remains documented above.
