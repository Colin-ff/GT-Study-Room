# G Study Room development and publishing

## Canonical source

- `https://github.com/Colin-ff/GT-Study-Room` is the only source of application code, question-bank data, assets and build/deployment scripts. Work in a checkout of this GitHub repository.
- Start by resolving the current GitHub `main` commit. Fetch/pull it and inspect local changes before editing. Never use the Sites source checkout as the development workspace.
- Implement and test changes here, then commit/push them to GitHub. Verify the accepted GitHub commit before publishing. If a connector is used instead of Git push, materialize that exact accepted commit and verify its tree/blob hashes.
- Do not copy fixes made in a Sites checkout back into GitHub as the normal workflow. If a problem is found during release, fix it in this repository, commit/push it, and prepare the release again.

## Publishing to the existing Site

- Preserve the project ID in `.openai/hosting.json`, the existing public audience and `https://gstudyroom.space`.
- Sites' internal source repository is a deployment mirror required by its hosting tools, not a second editable application. All application files in it must match one exact GitHub commit, including the `frontend/` directory structure; do not rewrite paths or maintain duplicate root templates.
- Open the existing Sites checkout using the supported Sites source helper, then run `python3 scripts/prepare_sites_release.py prepare --source <github-checkout> --stage <sites-checkout> --commit <accepted-github-sha>`.
- This command refuses a dirty/uncommitted source, checks every tracked source file, replaces the old deployment mirror, builds a clean `dist/`, and records the GitHub commit in generated release metadata. Keep credentials outside files and command arguments.
- Run the script's `verify` command with the same arguments immediately before Sites packaging. Package/push with the supported Sites source helper, save the matching archive-backed version, and deploy it to the existing Site. Preserve the preceding version for rollback.
- After deployment, verify the live page and `/release.json`. Report the user-facing Sites version and the matching GitHub commit. A GitHub push alone does not publish Sites; no unattended auto-deploy is configured.

## Compatibility

- Preserve existing test IDs, local-storage keys, browser records and domain unless the user requests a migration.
- Keep generated `dist/`, runtime files and credentials out of GitHub. `.openai/github-source.json` is generated deployment provenance, not application source.
- Run `python3 build.py`, the applicable existing tests, and `python3 -m unittest discover -s tests -p 'test_prepare_sites_release.py'` for deployment changes. Do not add unrelated product changes during release.

## Architecture and acceptance

- Read `docs/ARCHITECTURE.md` for the code map, `docs/MODULE_API.md` for public interfaces, and `docs/DEVELOPMENT.md` for test/acceptance commands. The frontend uses native ES Modules; keep the existing stack unless a task explicitly changes it.
- HTML templates, styles, app composition, feature controllers, domain rules and repositories have separate responsibilities. Do not move business logic back into page templates or make domain code depend on DOM/storage/UI.
- Extend question layouts and review providers through `frontend/config/exam-extensions.js`; add homepage tools through `frontend/config/study-tools.js`. Keep general scoring, storage and feature controllers stable.
- Run `npm test` for the complete check suite. For UI or module-loading changes, also verify the built pages in a real browser. Existing compiled bank baseline fixtures may only change with an explicitly reviewed content change.
- Shared-file ownership and future multi-agent handoff rules are in `docs/TEAM_WORKFLOW.md`. Claude is not connected by these files; do not claim an execution integration or branch-protection policy has been configured merely by writing instructions.
