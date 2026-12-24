# Cambridge GT 14–17 Reading layout audit

The [inventory](inventory.json) covers 111 groups in 16 tests from the main working tree on 2026-12-24. Each test covers Q1–40. PDF pages come from the bank. File hashes match the external PDF manifest.

| Book | Groups | Semantic | Text | Worksheet | Table | Flow | sourceImage | Image only | Main pairs |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 14 | 26 | 26 | 21 | 5 | 0 | 0 | 0 | 0 | 0 |
| 15 | 28 | 28 | 17 | 10 | 1 | 0 | 0 | 0 | 1 |
| 16 | 28 | 28 | 18 | 8 | 1 | 1 | 0 | 0 | 0 |
| 17 | 29 | 29 | 16 | 10 | 1 | 2 | 1 | 0 | 0 |
| Total | 111 | 111 | 72 | 33 | 3 | 3 | 1 | 0 | 1 |

Semantic groups use question text, a nonempty `worksheet`, or a `structuredLayout` table or flow chart. The counts use the active renderer. A stored `sourceImage` can coexist with a worksheet. Only image-only groups depend on the fallback.

All 28 Cambridge 15 groups have semantic data. The six structured groups below retain their prior acceptance and JPEG transcription records. Cambridge 17 Test 1 Q11–14 was accepted in `reading-layout-core` with desktop and 390×844 mobile captures. Its four sentence stems and worksheet are present.

## Groups recovered from embedded JPEGs

The following worksheets were transcribed from embedded scans. The original question IDs, answers and accepted variants are unchanged.

| Book | Test | Questions | Restored data | sourceImage | Desktop | Mobile |
|---:|---:|---|---|---|---|---|
| 16 | 2 | Q21–27 | Worksheet | Removed | Missing | Missing |
| 16 | 4 | Q15–20 | Worksheet | Removed | Missing | Missing |
| 17 | 1 | Q15–20 | Worksheet | Removed | Missing | Missing |
| 17 | 1 | Q21–27 | Worksheet | Removed | Missing | Missing |
| 17 | 1 | Q33–36 | Worksheet | Removed | Missing | Missing |
| 17 | 2 | Q15–20 | Worksheet | Removed | Missing | Missing |
| 17 | 2 | Q21–27 | Worksheet | Removed | Missing | Missing |
| 17 | 2 | Q37–40 | Worksheet | Removed | Missing | Missing |
| 17 | 3 | Q22–27 | Worksheet | Removed | Missing | Missing |
| 17 | 3 | Q37–40 | Worksheet | Removed | Missing | Missing |
| 17 | 4 | Q28–31 | Worksheet | Removed | Missing | Missing |

## Screenshot coverage

The [main checkout](../final-screenshots/) contains 1 desktop/mobile screenshot pair for this range. 110 groups lack a main checkout pair. Links point to those files. **External** identifies earlier captures in sibling worktrees. **Missing** means no matching capture was identified for that device. Source crops, obsolete image layouts and screenshots showing another group do not count.

The inventory lists external paths from the parent of the named worktree. `missingScreenshots` tracks only the main checkout. Acceptance reflects prior audit decisions. A screenshot alone does not establish acceptance.

## Cambridge 14

| Test | Questions | PDF page | Kind | Renderer | Stored image | Desktop | Mobile |
|---:|---|---:|---|---|---|---|---|
| 1 | Q1–6 | 18 | True / False / Not Given | standard-text | No | External | Missing |
| 1 | Q7–14 | 20 | Matching | standard-text | No | Missing | Missing |
| 1 | Q15–20 | 23 | Short answer | standard-text | No | Missing | Missing |
| 1 | Q21–27 | 25 | Short answer | standard-text | No | Missing | Missing |
| 1 | Q28–32 | 26 | Matching headings | standard-text | No | Missing | Missing |
| 1 | Q33–37 | 29 | Multiple choice | standard-text | No | Missing | Missing |
| 1 | Q38–40 | 30 | Summary completion | worksheet | No | Missing | External |
| 2 | Q1–7 | 41 | Matching | standard-text | No | Missing | Missing |
| 2 | Q8–14 | 43 | True / False / Not Given | standard-text | No | Missing | Missing |
| 2 | Q15–20 | 45 | Sentence completion | standard-text | No | Missing | Missing |
| 2 | Q21–27 | 47 | Note completion | standard-text | No | Missing | Missing |
| 2 | Q28–35 | 50 | Matching | standard-text | No | Missing | Missing |
| 2 | Q36–40 | 51 | Sentence completion | standard-text | No | Missing | Missing |
| 3 | Q1–7 | 63 | Matching | standard-text | No | External | Missing |
| 3 | Q8–14 | 65 | True / False / Not Given | standard-text | No | Missing | Missing |
| 3 | Q15–21 | 67 | Note completion | worksheet | No | Missing | Missing |
| 3 | Q22–27 | 69 | Flow-chart completion | worksheet | No | Missing | Missing |
| 3 | Q28–32 | 72 | Multiple choice | standard-text | No | Missing | Missing |
| 3 | Q33–36 | 73 | Matching researchers | standard-text | No | Missing | Missing |
| 3 | Q37–40 | 74 | Summary completion | worksheet | No | Missing | Missing |
| 4 | Q1–8 | 86 | Matching | standard-text | No | Missing | Missing |
| 4 | Q9–14 | 88 | True / False / Not Given | standard-text | No | Missing | Missing |
| 4 | Q15–19 | 90 | Note completion | worksheet | No | Missing | Missing |
| 4 | Q20–27 | 92 | Sentence completion | standard-text | No | Missing | Missing |
| 4 | Q28–32 | 95 | Multiple choice | standard-text | No | Missing | Missing |
| 4 | Q33–40 | 96 | True / False / Not Given | standard-text | No | Missing | Missing |

## Cambridge 15

| Test | Questions | PDF page | Kind | Renderer | Stored image | Desktop | Mobile |
|---:|---|---:|---|---|---|---|---|
| 1 | Q1–6 | 17 | True / False / Not Given | standard-text | No | Missing | Missing |
| 1 | Q7–14 | 19 | Matching | standard-text | No | Missing | Missing |
| 1 | Q15–22 | 21 | Note completion | worksheet | No | Missing | Missing |
| 1 | Q23–27 | 23 | Sentence completion | worksheet | No | Missing | Missing |
| 1 | Q28–31 | 26 | Multiple choice | standard-text | No | Missing | Missing |
| 1 | Q32–36 | 27 | Matching | standard-text | No | Missing | Missing |
| 1 | Q37–40 | 28 | Summary completion | worksheet | No | Missing | Missing |
| 2 | Q1–6 | 39 | True / False / Not Given | standard-text | No | Missing | Missing |
| 2 | Q7–14 | 41 | Matching | standard-text | No | Missing | Missing |
| 2 | Q15–20 | 43 | Table completion | table | No | [Main](../final-screenshots/c15-test2-structured-desktop.png) | [Main](../final-screenshots/c15-test2-structured-mobile-390x844.png) |
| 2 | Q21–27 | 45 | Note completion | worksheet | No | Missing | Missing |
| 2 | Q28–33 | 46 | Matching headings | standard-text | No | Missing | Missing |
| 2 | Q34–37 | 49 | Multiple choice | standard-text | No | Missing | Missing |
| 2 | Q38–40 | 50 | Summary completion | worksheet | No | Missing | Missing |
| 3 | Q1–7 | 61 | True / False / Not Given | standard-text | No | Missing | Missing |
| 3 | Q8–14 | 63 | Matching | standard-text | No | Missing | Missing |
| 3 | Q15–20 | 65 | Sentence completion | worksheet | No | Missing | Missing |
| 3 | Q21–27 | 67 | Matching | standard-text | No | Missing | Missing |
| 3 | Q28–30 | 70 | Multiple choice | standard-text | No | Missing | Missing |
| 3 | Q31–35 | 71 | Summary completion | worksheet | No | Missing | Missing |
| 3 | Q36–40 | 72 | Matching | standard-text | No | Missing | Missing |
| 4 | Q1–7 | 83 | Matching | standard-text | No | Missing | Missing |
| 4 | Q8–14 | 85 | True / False / Not Given | standard-text | No | Missing | Missing |
| 4 | Q15–20 | 87 | Sentence completion | worksheet | No | Missing | Missing |
| 4 | Q21–27 | 89 | Note completion | worksheet | No | Missing | Missing |
| 4 | Q28–32 | 92 | Summary completion | worksheet | No | Missing | Missing |
| 4 | Q33–37 | 93 | Matching | standard-text | No | Missing | Missing |
| 4 | Q38–40 | 94 | Multiple choice | standard-text | No | Missing | Missing |

## Cambridge 16

| Test | Questions | PDF page | Kind | Renderer | Stored image | Desktop | Mobile |
|---:|---|---:|---|---|---|---|---|
| 1 | Q1–6 | 20 | Matching | standard-text | No | Missing | Missing |
| 1 | Q7–14 | 22 | True / False / Not Given | standard-text | No | Missing | Missing |
| 1 | Q15–20 | 24 | Table completion | table | No | External | External |
| 1 | Q21–27 | 26 | Sentence completion | standard-text | No | Missing | Missing |
| 1 | Q28–34 | 27 | Matching headings | standard-text | No | Missing | Missing |
| 1 | Q35–37 | 30 | Multiple choice | standard-text | No | Missing | Missing |
| 1 | Q38–40 | 31 | Summary completion | worksheet | No | Missing | External |
| 2 | Q1–7 | 42 | True / False / Not Given | standard-text | No | Missing | Missing |
| 2 | Q8–14 | 44 | Matching | standard-text | No | Missing | Missing |
| 2 | Q15–20 | 46 | Note completion | worksheet | No | Missing | Missing |
| 2 | Q21–27 | 48 | Sentence completion | worksheet | No | Missing | Missing |
| 2 | Q28–32 | 51 | Multiple choice | standard-text | No | Missing | Missing |
| 2 | Q33–36 | 52 | Matching | standard-text | No | Missing | Missing |
| 2 | Q37–40 | 53 | Summary completion | worksheet | No | Missing | Missing |
| 3 | Q1–5 | 64 | Matching | standard-text | No | Missing | Missing |
| 3 | Q6–14 | 66 | True / False / Not Given | standard-text | No | Missing | Missing |
| 3 | Q15–22 | 68 | Note completion | worksheet | No | Missing | Missing |
| 3 | Q23–27 | 70 | Flow-chart completion | flow | No | External | External |
| 3 | Q28–33 | 71 | Matching headings | standard-text | No | Missing | Missing |
| 3 | Q34–36 | 74 | Multiple choice | standard-text | No | Missing | Missing |
| 3 | Q37–40 | 75 | Matching | standard-text | No | Missing | Missing |
| 4 | Q1–8 | 86 | Matching | standard-text | No | Missing | Missing |
| 4 | Q9–14 | 88 | True / False / Not Given | standard-text | No | Missing | Missing |
| 4 | Q15–20 | 90 | Sentence completion | worksheet | No | Missing | Missing |
| 4 | Q21–27 | 92 | Note completion | worksheet | No | Missing | Missing |
| 4 | Q28–31 | 95 | Multiple choice | standard-text | No | Missing | Missing |
| 4 | Q32–37 | 96 | Matching | standard-text | No | Missing | Missing |
| 4 | Q38–40 | 97 | Summary completion | worksheet | No | Missing | Missing |

## Cambridge 17

| Test | Questions | PDF page | Kind | Renderer | Stored image | Desktop | Mobile |
|---:|---|---:|---|---|---|---|---|
| 1 | Q1–5 | 18 | Matching | standard-text | No | Missing | Missing |
| 1 | Q6–10 | 20 | True / False / Not Given | standard-text | No | Missing | Missing |
| 1 | Q11–14 | 22 | Sentence completion | worksheet (accepted) | Yes | External | External |
| 1 | Q15–20 | 24 | Sentence completion | worksheet | No | Missing | Missing |
| 1 | Q21–27 | 26 | Note completion | worksheet | No | Missing | Missing |
| 1 | Q28–32 | 27 | Matching headings | standard-text | No | Missing | Missing |
| 1 | Q33–36 | 30 | Summary completion | worksheet | No | Missing | Missing |
| 1 | Q37–40 | 31 | Multiple choice | standard-text | No | Missing | Missing |
| 2 | Q1–5 | 42 | Matching | standard-text | No | Missing | Missing |
| 2 | Q6–14 | 44 | True / False / Not Given | standard-text | No | Missing | Missing |
| 2 | Q15–20 | 46 | Note completion | worksheet | No | Missing | Missing |
| 2 | Q21–27 | 48 | Sentence completion | worksheet | No | Missing | Missing |
| 2 | Q28–32 | 51 | Matching | standard-text | No | Missing | Missing |
| 2 | Q33–36 | 52 | Multiple choice | standard-text | No | Missing | Missing |
| 2 | Q37–40 | 53 | Summary completion | worksheet | No | Missing | Missing |
| 3 | Q1–6 | 64 | Matching | standard-text | No | Missing | Missing |
| 3 | Q7–14 | 66 | True / False / Not Given | standard-text | No | Missing | Missing |
| 3 | Q15–21 | 68 | Flow-chart completion | flow | No | External | External |
| 3 | Q22–27 | 70 | Sentence completion | worksheet | No | Missing | Missing |
| 3 | Q28–33 | 71 | Matching headings | standard-text | No | Missing | Missing |
| 3 | Q34–36 | 74 | Multiple choice | standard-text | No | Missing | Missing |
| 3 | Q37–40 | 75 | Summary completion | worksheet | No | Missing | Missing |
| 4 | Q1–7 | 86 | Matching | standard-text | No | Missing | Missing |
| 4 | Q8–14 | 88 | True / False / Not Given | standard-text | No | Missing | Missing |
| 4 | Q15–21 | 90 | Flow-chart completion | flow | No | External | External |
| 4 | Q22–27 | 92 | Table completion | table | No | External | External |
| 4 | Q28–31 | 95 | Summary completion | worksheet | No | Missing | Missing |
| 4 | Q32–36 | 96 | Multiple choice | standard-text | No | Missing | Missing |
| 4 | Q37–40 | 97 | Matching | standard-text | No | Missing | Missing |
