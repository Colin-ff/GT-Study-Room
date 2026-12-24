# Cambridge GT 18–20 Reading layout audit

The [inventory](inventory.json) covers 84 groups in 12 tests from the main working tree on 2026-12-24. Each test covers Q1–40. PDF pages come from the bank. File hashes match the external PDF manifest.

| Book | Groups | Semantic | Text | Worksheet | Table | Flow | sourceImage | Image only | Main pairs |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 18 | 27 | 27 | 15 | 12 | 0 | 0 | 12 | 0 | 0 |
| 19 | 29 | 29 | 19 | 9 | 0 | 1 | 0 | 0 | 1 |
| 20 | 28 | 28 | 17 | 8 | 1 | 2 | 0 | 0 | 1 |
| Total | 84 | 84 | 51 | 29 | 1 | 3 | 12 | 0 | 2 |

Semantic groups use question text, a nonempty `worksheet`, or a `structuredLayout` table or flow chart. The counts use the active renderer. A stored `sourceImage` can coexist with a worksheet. Only image-only groups depend on the fallback.

All 29 Cambridge 19 groups and all 28 Cambridge 20 groups have semantic data. Cambridge 18 worksheets take precedence over retained scans. See [Cambridge 17 Test 1 Q11–14](../reading-layout-14-17/README.md#cambridge-17) for the accepted example.

## Groups recovered from embedded JPEGs

Each group below was transcribed from its embedded scan. The original question IDs, answers and accepted variants are unchanged. The multiple-choice renderer uses the question text and all four options per question.

| Book | Test | Questions | Restored data | sourceImage | Desktop | Mobile |
|---:|---:|---|---|---|---|---|
| 18 | 2 | Q32–35 | 4 stems and 16 options | Removed | Missing | Missing |

## Screenshot coverage

The [main checkout](../final-screenshots/) contains 2 desktop/mobile screenshot pairs for this range. 82 groups lack a main checkout pair. Links point to those files. **External** identifies earlier captures in sibling worktrees. **Missing** means no matching capture was identified for that device. Source crops, obsolete image layouts and screenshots showing another group do not count.

The inventory lists external paths from the parent of the named worktree. `missingScreenshots` tracks only the main checkout. Acceptance reflects prior audit decisions. A screenshot alone does not establish acceptance.

## Cambridge 18

| Test | Questions | PDF page | Kind | Renderer | Stored image | Desktop | Mobile |
|---:|---|---:|---|---|---|---|---|
| 1 | Q1–7 | 19 | True / False / Not Given | standard-text | No | Missing | External |
| 1 | Q8–14 | 21 | Matching | standard-text | No | Missing | Missing |
| 1 | Q15–22 | 23 | Note completion | worksheet | Yes | Missing | Missing |
| 1 | Q23–27 | 25 | Table completion | worksheet | Yes | Missing | Missing |
| 1 | Q28–33 | 26 | Matching headings | standard-text | No | Missing | Missing |
| 1 | Q34–37 | 29 | Summary completion | worksheet | Yes | Missing | Missing |
| 1 | Q38–40 | 30 | Multiple choice | standard-text | No | Missing | Missing |
| 2 | Q1–8 | 43 | Matching | standard-text | No | Missing | Missing |
| 2 | Q9–14 | 45 | True / False / Not Given | standard-text | No | Missing | Missing |
| 2 | Q15–21 | 47 | Note completion | worksheet | Yes | Missing | Missing |
| 2 | Q22–27 | 50 | Sentence completion | worksheet | Yes | Missing | Missing |
| 2 | Q28–31 | 53 | Matching | standard-text | No | Missing | Missing |
| 2 | Q32–35 | 54 | Multiple choice | standard-text | No | Missing | Missing |
| 2 | Q36–40 | 55 | Summary completion | worksheet | Yes | Missing | Missing |
| 3 | Q1–7 | 67 | Matching | standard-text | No | Missing | Missing |
| 3 | Q8–14 | 69 | True / False / Not Given | standard-text | No | Missing | Missing |
| 3 | Q15–20 | 71 | Sentence completion | worksheet | Yes | Missing | Missing |
| 3 | Q21–27 | 73 | Note completion | worksheet | Yes | Missing | Missing |
| 3 | Q28–33 | 76 | Matching | standard-text | No | Missing | Missing |
| 3 | Q34–37 | 77 | Multiple choice | standard-text | No | Missing | Missing |
| 3 | Q38–40 | 78 | Diagram labelling | worksheet | Yes | Missing | Missing |
| 4 | Q1–7 | 90 | Matching | standard-text | No | Missing | Missing |
| 4 | Q8–14 | 92 | True / False / Not Given | standard-text | No | Missing | Missing |
| 4 | Q15–21 | 94 | Sentence completion | worksheet | Yes | Missing | Missing |
| 4 | Q22–27 | 97 | Table completion | worksheet | Yes | Missing | Missing |
| 4 | Q28–34 | 98 | Matching headings | standard-text | No | Missing | Missing |
| 4 | Q35–40 | 101 | Sentence completion | worksheet | Yes | Missing | Missing |

## Cambridge 19

| Test | Questions | PDF page | Kind | Renderer | Stored image | Desktop | Mobile |
|---:|---|---:|---|---|---|---|---|
| 1 | Q1–7 | 19 | True / False / Not Given | standard-text | No | Missing | Missing |
| 1 | Q8–14 | 21 | Matching | standard-text | No | Missing | Missing |
| 1 | Q15–21 | 23 | Sentence completion | worksheet | No | Missing | Missing |
| 1 | Q22–27 | 25 | Note completion | worksheet | No | Missing | Missing |
| 1 | Q28–32 | 26 | Matching headings | standard-text | No | Missing | Missing |
| 1 | Q33–37 | 29 | Summary completion | worksheet | No | Missing | Missing |
| 1 | Q38–40 | 30 | Multiple choice | standard-text | No | Missing | Missing |
| 2 | Q1–7 | 42 | Matching | standard-text | No | Missing | Missing |
| 2 | Q8–14 | 44 | True / False / Not Given | standard-text | No | Missing | Missing |
| 2 | Q15–20 | 46 | Flow-chart completion | flow | No | [Main](../final-screenshots/c19-test2-structured-desktop.png) | [Main](../final-screenshots/c19-test2-structured-mobile-390x844.png) |
| 2 | Q21–27 | 48 | Sentence completion | worksheet | No | Missing | Missing |
| 2 | Q28–31 | 51 | Multiple choice | standard-text | No | Missing | Missing |
| 2 | Q32–35 | 52 | Matching | standard-text | No | Missing | Missing |
| 2 | Q36–39 | 53 | Summary completion | worksheet | No | Missing | Missing |
| 2 | Q40–40 | 53 | Multiple choice | standard-text | No | Missing | Missing |
| 3 | Q1–8 | 65 | Matching | standard-text | No | Missing | Missing |
| 3 | Q9–14 | 67 | Matching | standard-text | No | Missing | Missing |
| 3 | Q15–21 | 69 | Note completion | worksheet | No | Missing | Missing |
| 3 | Q22–27 | 71 | Sentence completion | worksheet | No | Missing | Missing |
| 3 | Q28–32 | 74 | Multiple choice | standard-text | No | Missing | Missing |
| 3 | Q33–36 | 75 | Matching | standard-text | No | Missing | Missing |
| 3 | Q37–40 | 75 | Summary completion | worksheet | No | Missing | Missing |
| 4 | Q1–5 | 86 | Matching | standard-text | No | Missing | Missing |
| 4 | Q6–14 | 88 | True / False / Not Given | standard-text | No | Missing | Missing |
| 4 | Q15–24 | 91 | True / False / Not Given | standard-text | No | Missing | Missing |
| 4 | Q25–27 | 93 | Short answer | standard-text | No | Missing | Missing |
| 4 | Q28–30 | 96 | Summary completion | worksheet | No | Missing | Missing |
| 4 | Q31–36 | 97 | Matching | standard-text | No | Missing | Missing |
| 4 | Q37–40 | 98 | Multiple choice | standard-text | No | Missing | Missing |

## Cambridge 20

| Test | Questions | PDF page | Kind | Renderer | Stored image | Desktop | Mobile |
|---:|---|---:|---|---|---|---|---|
| 1 | Q1–5 | 17 | Matching | standard-text | No | Missing | Missing |
| 1 | Q6–14 | 19 | True / False / Not Given | standard-text | No | Missing | Missing |
| 1 | Q15–21 | 21 | Sentence completion | worksheet | No | Missing | Missing |
| 1 | Q22–27 | 23 | Note completion | worksheet | No | Missing | Missing |
| 1 | Q28–32 | 26 | Matching | standard-text | No | Missing | Missing |
| 1 | Q33–36 | 26 | Multiple choice | standard-text | No | Missing | Missing |
| 1 | Q37–39 | 27 | Summary completion | worksheet | No | Missing | Missing |
| 1 | Q40–40 | 27 | Multiple choice | standard-text | No | Missing | Missing |
| 2 | Q1–7 | 38 | Matching | standard-text | No | Missing | Missing |
| 2 | Q8–14 | 40 | Flow-chart completion | flow | No | Missing | Missing |
| 2 | Q15–21 | 42 | Table completion | table | No | [Main](../final-screenshots/c20-test2-structured-desktop.png) | [Main](../final-screenshots/c20-test2-structured-mobile-390x844.png) |
| 2 | Q22–27 | 44 | Flow-chart completion | flow | No | Missing | Missing |
| 2 | Q28–30 | 47 | Multiple choice | standard-text | No | Missing | Missing |
| 2 | Q31–35 | 48 | Matching | standard-text | No | Missing | Missing |
| 2 | Q36–40 | 49 | Summary completion | worksheet | No | Missing | Missing |
| 3 | Q1–7 | 60 | Matching | standard-text | No | Missing | Missing |
| 3 | Q8–14 | 62 | True / False / Not Given | standard-text | No | Missing | Missing |
| 3 | Q15–21 | 64 | True / False / Not Given | standard-text | No | Missing | Missing |
| 3 | Q22–27 | 66 | Sentence completion | worksheet | No | Missing | Missing |
| 3 | Q28–34 | 69 | Matching | standard-text | No | Missing | Missing |
| 3 | Q35–40 | 70 | Matching | standard-text | No | Missing | Missing |
| 4 | Q1–7 | 81 | Matching | standard-text | No | Missing | Missing |
| 4 | Q8–14 | 83 | True / False / Not Given | standard-text | No | Missing | Missing |
| 4 | Q15–21 | 85 | Note completion | worksheet | No | Missing | Missing |
| 4 | Q22–27 | 87 | Sentence completion | worksheet | No | Missing | Missing |
| 4 | Q28–33 | 88 | Matching headings | standard-text | No | Missing | Missing |
| 4 | Q34–37 | 91 | Summary completion | worksheet | No | Missing | Missing |
| 4 | Q38–40 | 92 | Multiple choice | standard-text | No | Missing | Missing |
