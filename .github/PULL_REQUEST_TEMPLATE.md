## Change and scope

Describe the user-visible result, task owner, starting commit and paths changed. Explain shared-file or cross-module changes.

## Contracts and compatibility

List interface/schema changes, affected callers, and how existing answers, drafts, history and notebook entries are preserved.

## Validation

- [ ] Relevant behavior tests added/updated; `npm test` passes.
- [ ] Affected reading/writing/notebook workflows checked.
- [ ] Desktop/mobile and browser resource loading checked for UI/asset changes.
- [ ] No generated dist, credentials or unreviewed baseline changes committed.

Include actual commands/results and screenshots or browser observations when relevant. State known limitations and unfinished work.

## Release

Deploy only the accepted GitHub commit via DEPLOYMENT.md. Record the Sites version and source commit after release; keep rollback available.
