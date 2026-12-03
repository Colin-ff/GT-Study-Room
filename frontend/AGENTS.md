# Frontend working rules

- Read `../docs/ARCHITECTURE.md` and `../docs/MODULE_API.md` before changing module boundaries.
- Keep HTML structure, CSS, browser event coordination, domain rules and persistence separate. Native ES Modules are the current stack; do not reintroduce long inline scripts/styles or a second legacy copy.
- `domain/` must not access DOM/storage or import UI/data adapters. `data/` must not import UI. Add a test when changing a public contract or business rule.
- Register new question renderers and review providers through `config/exam-extensions.js`. Keep generic scoring, persistence and controllers stable.
- Preserve data attributes, question IDs, storage keys and UTF-16 highlight offsets. A layout change must not silently invalidate saved selections or records.
- Shared entry points, contracts and visual tokens need one task owner. Coordinate changes through the task/PR; directory ownership is not an automatic permission boundary.
- Run `npm test` and verify affected behavior in a real browser. Do not hide errors by weakening tests or rewriting the bank baseline fixture without a documented content change.
