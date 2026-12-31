# Live Sites v35 vocabulary coverage audit

Date: 2026-12-31

## Release identity

`https://gstudyroom.space/release.json` returned HTTP 200 with merge commit `22ea89a5e7e031c5a898e11ccb7cbd4751628b7a` and tree `72c3e6cd1af248a26cf18e9dea00009c14b28670`. The audit opened the live Cambridge 15 GT Test 1 and Test 2 reading pages in Chromium through CDP. No application code, localStorage record, merge, or deployment was changed.

## Current highlighted DOM

The live browser profile currently exposes three highlighted DOM spans per test. T1 has `Consumer` yellow, `What` green, and `You` yellow. All three resolve through the local provider. T2 has `Harvey's` yellow, `Harv` green, and `The` yellow. `Harvey's` and the partial token `Harv` return the client message `暂未收录`, while `The` resolves. Therefore the current DOM audit is **6 marked spans total, 4 registered, 2 unregistered**.

## Requested screenshot terms

The exact selections `client`, `lorries`, `cluttering`, `decorated`, `nonsense`, `competitive`, `organising`, `van`, and `vehicle` were tested without saving them. All nine return `暂未收录` from the live selection translator. The first eight occur in the Test 2 passage. `vehicle` occurs in the Test 2 question text. `cluttering` is only a substring of the article's `de-cluttering`, and `nonsense` is part of `no-nonsense competitive pricing`, so the exact selected forms have no provider row. The phrase `organising transport` resolves, showing that the provider contains a phrase-level row while the standalone article token `organising` is absent. `heavy-duty locks and keys` also resolves.

The exact provider/source key checks and client translation results are in `provider-presence.json`.

## Vocabulary and synonym rendering

The current browser-local vocabulary panel renders 2 rows for T1 (`Consumer` translated with its handwritten note and `You` translated) and 3 rows for T2 (`Harvey's` unregistered, `The` translated, and the seeded `Consumer` row). The panel exposes yellow, green, and all translation menu entries. T1 and T2 each display six ordered built-in synonym rows plus the manual `manual source → manual prompt` row.

Screenshots and DOM captures are in this directory. `t2-client-missing.png` reproduces the client missing prompt. `t1-vocab.png` and `t2-vocab.png` capture the rendered word tables and synonym lists.

## Structured evidence

`audit.json` contains the complete structured counts, highlighted rows, target statuses, vocabulary panel DOM, and synonym rows.
