# 15T1 Vocabulary panel acceptance

Date: 2026-12-30
Preview: `http://localhost:4173/tests/cambridge-15-gt/test-1.html?mode=reading`

## Browser evidence

A seeded History Review record was loaded for Cambridge 15 Test 1. The seed included reading answers, passage and question highlights, writing drafts, and a handwritten vocabulary note. The attempt storage value remained byte-for-byte unchanged after opening History Review, opening Vocabulary, selecting text, and running yellow batch translation.

- Screenshots are in this directory.
- `desktop.png` shows the 1440x960 review with the Vocabulary panel.
- `desktop-synonym.png` shows the visible 同义替换 tab and six ordered rows.
- `desktop-entries.png` shows a translated entry with an English term, definition, and preserved handwritten note.
- `desktop-floating.png` shows the selected-text toolbar with yellow, green, clear, translate, and collect actions.
- `mobile-390.png` and `mobile-320.png` show the panel at the stacked mobile layout after scrolling to it.
- `browser-evidence.json` contains the DOM, width, storage, and console checks.

The top passage controls are absent from the visible layout. The Vocabulary panel exposes the 单词与短语 and 同义替换 tabs, the 一键翻译 menu with 黄色高亮, 绿色高亮, and 全部高亮, and the + 加词 action. The selection toolbar exposes yellow highlight, green highlight, 清除高亮, 翻译, and + 收词. The seeded handwritten note stayed `my handwritten note` after translation, while the definition rendered separately in the left entry column.

| Viewport | scrollWidth | innerWidth | Result |
| --- | ---: | ---: | --- |
| Desktop | 1425 | 1440 | Pass |
| 390 x 844 | 390 | 390 | Pass |
| 320 x 760 | 320 | 320 | Pass |

Runtime console exceptions: 0. Browser evidence reports no network errors.

## Automated checks

- `node --test tests/*.test.cjs` passed, 65 tests.
- `py -3 build.py` passed.
- `PYTHONUTF8=1 py -3 -m unittest discover -s tests` was attempted. Three release-test cases failed before their intended assertions because the temporary source copy reports `.gitignore` bytes do not match the committed blob. This is the existing release-harness line-ending issue, unrelated to the UI change.

## Scope

No merge or Site deployment was performed.
