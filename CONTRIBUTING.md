# Contributing To The SHAFT User Guide

This repository (`AutomatestHQ/docs`) contains the Automatest Docusaurus documentation hub published at
[docs.automatest.org](https://docs.automatest.org/). Upstream sources of truth live in
[AutomatestHQ/chaos-engine](https://github.com/AutomatestHQ/chaos-engine) and [AutomatestHQ/shaft](https://github.com/AutomatestHQ/shaft).

## 1. Check Out The Code

Fork the repository if you are not a maintainer. Then clone your fork:

```bash
git clone https://github.com/<your-user>/docs.git
cd docs
git remote add upstream https://github.com/AutomatestHQ/docs.git
```

Maintainers can clone the canonical repository directly:

```bash
git clone https://github.com/AutomatestHQ/docs.git
cd docs
```

Start every change from current `main`:

```bash
git fetch --prune origin
git switch main
git pull --ff-only origin main
git switch -c <short-topic-branch>
```

If you work from a fork, replace the pull command with:

```bash
git fetch --prune upstream
git switch main
git merge --ff-only upstream/main
git push origin main
git switch -c <short-topic-branch>
```

## 2. Install The Toolchain

Required:

- Node.js >=22.13.0.
- Yarn 1.22.22.
- Git.

Verify the active tools:

```bash
node --version
yarn --version
git --version
```

Install dependencies:

```bash
yarn install
```

Install the browser used by the Playwright validation:

```bash
yarn playwright install chromium
```

## 3. Run The Site Locally

```bash
yarn start
```

Docusaurus prints the local browser URL after startup. Use that page to inspect
changed routes while editing.

## 4. Make The Change

- Keep one canonical page per concept.
- Verify APIs, properties, commands, dependencies, and compatibility claims
  against executable engine source before documenting them.
- Read current release data from `src/data/releases.json`.
- Put recurring executable commands and dependency snippets in
  `src/data/snippets.json` or existing `src/components/DocSnippets` components
  instead of duplicating literals across pages.
- Put user documentation under `docs/`.
- Put operational material under `docs/maintainers/`.
- Keep historical records under `docs/archive/` with archive metadata intact.
- Do not add unsupported adoption, performance, compatibility, or "latest"
  claims.
- Do not commit secrets, generated builds, Playwright reports, or local
  credential files.
- In MDX, pass `FAIcon` an imported icon object (`icon={faStar}`). String and
  array props such as `icon="star"` or `icon={["fas", "star"]}` render nothing,
  and `yarn test:docs` rejects them. `FAIcon` renders client-side only (through
  `BrowserOnly`), so icons are missing from the server HTML: never make an icon
  the only carrier of meaning.

For coordinated engine changes, update this guide in the same delivery and link
the engine pull request.

## 5. Validate The Change

Run the full documentation contract:

```bash
yarn test
yarn typecheck
yarn build
yarn test:a11y
yarn test:playwright
```

`yarn test:a11y` runs the homepage audit headlessly with Playwright-managed
Chromium and axe-core. It does not use the machine's browser or ChromeDriver.
Run `yarn playwright install chromium` again after changing the Playwright
version so the browser revision matches the test runner.

For visual changes, also inspect the affected built page in a browser and add
screenshots or browser evidence to the pull request.

## 6. Open The Pull Request

Push your branch:

```bash
git push -u origin <short-topic-branch>
```

Open a pull request against `AutomatestHQ/docs:main`.

The PR is ready for review when it includes:

- A clear problem statement and solution summary.
- The canonical routes affected by the change.
- Validation commands and results copied into the PR description.
- Screenshots or browser evidence for visual changes.
- A linked engine PR when the documentation change supports engine behavior.
- Source links or code references for public claims.
- No generated builds, reports, secrets, or credentialed cloud output.

Reviewers should be able to check out the branch, run the listed commands, and
see the same result.

## 7. Automated Release Sync GitHub App Setup (Maintainers)

`.github/workflows/release-sync.yml` synchronizes SHAFT release metadata and the
properties catalog from `AutomatestHQ/shaft` into `chore/release-sync` (labelled
`automated-release`) and arms auto-merge (`--merge`).

Because PRs created or pushed with the default `GITHUB_TOKEN` do not trigger
`on: pull_request` (`Docs Build`) under GitHub Actions anti-recursion rules,
`release-sync.yml` mints a short-lived, least-privilege GitHub App installation
token via a SHA-pinned `actions/create-github-app-token` step rather than using
a long-lived personal PAT.

### Provisioning the repository secrets

1. Create a private GitHub App owned by `AutomatestHQ` (for example,
   `automatest-docs-release-sync`) with webhooks disabled and repository
   permissions strictly limited to:
   - **Contents**: `Read and write`
   - **Pull requests**: `Read and write`
   - All other permissions: `No access`
2. Install the App strictly on **Only select repositories -> `AutomatestHQ/docs`**.
3. Generate a private key (`.pem`) in the App settings, then store the App's
   Client ID (or numeric App ID) and private key in `AutomatestHQ/docs`
   repository Actions secrets (never commit keys or IDs to git):

```bash
gh secret set RELEASE_SYNC_APP_ID --repo AutomatestHQ/docs --body "<app-client-id-or-id>"
gh secret set RELEASE_SYNC_APP_PRIVATE_KEY --repo AutomatestHQ/docs < /path/to/release-sync.private-key.pem
```

4. Verify end-to-end by triggering the workflow manually (`workflow_dispatch`)
   and confirming the `chore/release-sync` PR runs `Docs Build` automatically,
   merges via `--merge`, and triggers `deploy.yml`.

If `RELEASE_SYNC_APP_ID` or `RELEASE_SYNC_APP_PRIVATE_KEY` is not yet
configured, `release-sync.yml` emits an explicit warning notice and falls back
safely to `GITHUB_TOKEN` (no automatic `Docs Build` trigger until the two
secrets are provisioned).
