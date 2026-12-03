# GitHub → Sites release workflow

GitHub `Colin-ff/GT-Study-Room` is the only editable source. The live site remains `https://gstudyroom.space`, hosted by the existing public Sites project. Sites' internal Git repository is a deployment mirror required by its publishing tools, not a second development repository.

## Change the website

1. Resolve the current GitHub `main` commit. Fetch/pull it into a GitHub checkout and inspect pending work before making changes.
2. Edit `frontend/`, `bank/`, `assets/`, the builder or repository scripts in that checkout. Run `npm test` and inspect affected built pages in a browser.
3. Commit/push to GitHub (or use the GitHub connector), then verify the full accepted GitHub commit SHA. Use that fixed commit throughout the release rather than a moving `main` reference.
4. If GitHub access is supplied by a connector, a verified snapshot is acceptable: every file and mode must match the commit's Git tree/blob hashes. Reuse local file caches only after verifying those hashes. Do not use the previous Sites checkout as an unverified source.

The normal local start is:

```sh
git clone https://github.com/Colin-ff/GT-Study-Room.git
cd GT-Study-Room
python3 build.py
```

For existing checkouts, fetch/pull and inspect local changes instead of cloning over work.

## Prepare the release

First open the existing Sites source checkout using its supported source helper. Preserve the project ID in `.openai/hosting.json`, current public access, and domain. This is a separate staging checkout, not the development workspace.

```sh
python3 scripts/prepare_sites_release.py prepare \
  --source /absolute/path/to/github-checkout \
  --stage /absolute/path/to/sites-checkout \
  --commit FULL_ACCEPTED_GITHUB_SHA
```

The command verifies the canonical GitHub origin, selected source HEAD, a clean working tree and every committed file hash. It requires the existing Sites project in the staging checkout and refuses pending staging changes. It then removes the old deployment mirror and generated output, preserves only Git/runtime state, copies the committed source without layout changes, and builds `dist/` from scratch.

It writes generated provenance to `.openai/github-source.json` and `dist/release.json`: GitHub repository, commit, source tree, file count and preparation time. These are release metadata, not editable application code. Credentials never belong in those files or in GitHub.

## Verify and publish

Immediately before packaging, run:

```sh
python3 scripts/prepare_sites_release.py verify \
  --source /absolute/path/to/github-checkout \
  --stage /absolute/path/to/sites-checkout \
  --commit FULL_ACCEPTED_GITHUB_SHA
```

The verification rejects missing, modified or extra source files, wrong executable modes and mismatched release metadata. If any release issue requires a code change, make it in GitHub and prepare a new accepted commit; do not patch the staging files.

Use the supported Sites source helper from the staging checkout to commit/push the mirror and package its built `dist/` plus hosting manifest. Pass that helper's returned Sites commit and unchanged archive to save a version, then deploy that saved version to the same public project. The Sites mirror commit is a separate hosting identifier; the published `release.json` records the corresponding GitHub commit.

After deployment, verify the live page and `https://gstudyroom.space/release.json`. Report both the user-facing Sites version and GitHub source commit. Preserve the previous Sites version for rollback.

## Checks

```sh
npm ci
npm test
```

The complete suite covers domain rules, browser interactions, extension interfaces, all 28 compiled Cambridge test packs and release integrity. The static Python build itself needs no npm dependencies. Existing test IDs and browser storage keys must stay stable. Do not run test commands inside the Sites mirror; build/release there only through the supported preparation script, which avoids generating Python caches in the source mirror.

## Automation boundary

This workflow is executed by the developer/agent on request. It is not an unattended GitHub-push-to-Sites integration. Do not store short-lived Sites credentials as repository files or assume `git push` changes the live site. Automatic publishing, if added later, needs a separately supported authentication and release integration.
