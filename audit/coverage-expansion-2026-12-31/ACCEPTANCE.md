# Cambridge 15 T3/T4 and Cambridge 16/17 inventory audit

Date: 2026-12-31
Branch: `Colin-ff/reading-vocabulary-v2`

## Inventory

`target-inventory.json` covers Cambridge 15 Test 3 and Test 4 plus Cambridge 16 and 17 Tests 1-4. It records every reading passage, article block count, question count, article/question character counts, lexical token counts and the absence of recorded yellow/green spans in this checkout.

`target-missing-terms.json` is the complete article/question lexical inventory for those ten tests. It contains 13,315 unregistered term records with book, test, passage, location and reason. Every record is marked unregistered because this branch has no verified local provider row or source-backed Chinese meanings for these books.

## Blocking evidence

`frontend/data/sample-translations.js` currently supports only `cambridge-15-gt/test-1` and `cambridge-15-gt/test-2`. No repository file contains T3/T4 or 16/17 vocabulary definitions, and no saved highlight fixture exists for those tests. Adding guessed POS or Chinese meanings would violate the requirement to avoid invented definitions, so provider rows and translation screenshots for those tests are blocked until verified local semantic data or marked-span data is supplied.

The completed T1/T2 indexed provider, history compatibility and browser evidence remain unchanged from commit `0487820`. No code, user records or deployment were modified in this blocked stage.
