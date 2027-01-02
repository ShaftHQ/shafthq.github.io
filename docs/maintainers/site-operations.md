---
id: site-operations
title: Documentation site operations
description: Develop, validate, and deploy the canonical SHAFT documentation site.
slug: /site-operations
sidebar_position: 2
tags: [maintainers, docusaurus, cloudflare-workers, github-pages]
---

# Documentation site operations

The Docusaurus repository is the canonical source for SHAFT product,
architecture, usage, migration, and maintainer documentation. The canonical
public URL is
[docs.automatest.org](https://docs.automatest.org/) (with legacy `shafthq.github.io` returning HTTP 301 to `https://docs.automatest.org/`).

GitHub Pages publishes the public guide for users. Cloudflare Workers hosts the
`/api/gemini-proxy` and stateless multi-provider `/api/llm-proxy` backend APIs
and can also serve the same static build as an operational mirror. Do not change
Squarespace DNS for this GitHub Pages recovery path.

## Local development

Use Node.js >=22.13.0 and Yarn 1.22.22. Install the repository's version-matched
Chromium once after installing dependencies:

```bash
yarn install
yarn playwright install chromium
yarn start
```

Cloudflare Workers Builds uses `wrangler.toml`, builds with `yarn build`,
uploads `build/` through `[assets]`, and routes `/api/gemini-proxy` and
`/api/llm-proxy` through `worker/index.js`. Set `YARN_VERSION=1.22.22`,
`GEMINI_API_KEY`, `GOOGLE_OAUTH_CLIENT_ID`, and
`GOOGLE_OAUTH_QUOTA_MODE=user-project` in Cloudflare Workers Builds environment
variables so the `shaft-engine` operational mirror builds with Google Sign-In
enabled alongside GitHub Pages (never hardcode OAuth Client IDs in
`wrangler.toml` or tracked source, and do not commit secrets). Also set
`GOOGLE_OAUTH_CLIENT_ID` (single client ID or comma-separated allowlist) in the
Cloudflare Worker **runtime** environment variables (not only Workers Builds
build-time vars) so `verifyGoogleIdentity` enforces Google OAuth `aud`/`azp`
matching against `oauth2.googleapis.com/tokeninfo` before spending the shared
`GEMINI_API_KEY`. When unset in runtime env, the Worker falls back to
`openidconnect.googleapis.com/v1/userinfo` identity checks (without `aud`/`azp`
matching) so unconfigured deployments do not break sign-in. Once runtime
`GOOGLE_OAUTH_CLIENT_ID` is confirmed live, set `REQUIRE_OAUTH_AUDIENCE=true`
(opt-in fail-closed guard) to reject unset allowlists and `tokeninfo` replies
missing `expires_in` outside `ENVIRONMENT=development` (see issue `#1300`).

GitHub Pages uses `.github/workflows/deploy.yml` and publishes `build/` as the
canonical public guide at `https://docs.automatest.org/`.

### Automated dependency merges and deploys

`.github/workflows/dependabot-auto-merge.yml` authenticates with
`secrets.GITHUB_TOKEN` (no PAT or GitHub App secret required) and resolves the
repository's live default branch dynamically (supporting both `master` and
`main` across the P6 cutover). Because `GITHUB_TOKEN` merges do not emit
downstream `on: push` events, `.github/workflows/deploy.yml` also listens to
`workflow_run` on `Dependabot auto-merge` completion (only when
`conclusion == 'success'`, `head_branch` is `master` or `main`, and same-repo).
A lightweight `guard` job (`permissions: { actions: read, contents: read }`)
compares the checked-out default branch HEAD against the `gh-pages` commit
subject (`Deploy site from <sha>`), prior `head_sha` runs, and recent
`workflow_run` `deploy` job names (which embed `<master_sha>`), streaming
compact `--jq` projections via temp files to avoid `MAX_ARG_STRLEN`. Transient
API failures fail `guard` loudly (leaving `deploy` skipped so the next
20-minute cron retries), whereas a `deploy` job that already succeeded, failed,
or timed out for `<master_sha>` is skipped to prevent retry loops (use
`workflow_dispatch` to re-run a failed deploy). On zero-diff `workflow_run`
deploys, `Release` records an empty `Deploy site from <sha>` commit on
`gh-pages` so subsequent cron runs skip with zero API calls.
`update-sitemap.yml` triggers on `[master, main]` pushes and
`workflow_dispatch` (Dependabot PRs already run `yarn build` via
`PR Build Gate`). `release-sync.yml` resolves the default branch dynamically and mints a
short-lived, least-privilege GitHub App installation token (`contents: write`,
`pull-requests: write` scoped strictly to `AutomatestHQ/docs`) when
`RELEASE_SYNC_APP_ID` and `RELEASE_SYNC_APP_PRIVATE_KEY` are configured so
`chore/release-sync` PRs automatically trigger `PR Build Gate` (`Docs Build`),
merge via `--merge`, and trigger `deploy.yml`. When those repository secrets are
not yet provisioned, the workflow emits an explicit warning notice and falls
back safely to `GITHUB_TOKEN` (see `CONTRIBUTING.md` section 7 for owner setup
steps).

### Transfer and `master` -> `main` cutover readiness (P6 / `#1539`)

- Workflows (`deploy.yml`, `update-sitemap.yml`, `dependabot-auto-merge.yml`,
  `release-sync.yml`) accept both `master` and `main` so transferring the
  repository to `AutomatestHQ/docs` and renaming the default branch to `main`
  requires zero workflow downtime.
- `docusaurus.config.js` declares `organizationName: 'AutomatestHQ'` and
  `projectName: 'docs'`, and resolves `editUrl` dynamically from
  `DOCS_REPO_SLUG` / `GITHUB_REPOSITORY` and `DOCS_EDIT_BRANCH` /
  `GITHUB_BASE_REF` / `GITHUB_REF_NAME` so Edit links stay valid before and
  after transfer. For Cloudflare Workers Builds mirrors prior to transfer,
  set `DOCS_REPO_SLUG=ShaftHQ/shafthq.github.io` and `DOCS_EDIT_BRANCH=master`,
  then remove them (or flip to `AutomatestHQ/docs` and `main`) once the repo
  transfer and branch rename complete.
- Embedded dark Hero GIFs on `docs.automatest.org` use
  `CaliberDocsHeroMedia` (`.cal-v21-docs-hero-frame`, `--cal-v21-docs-matte: #0F172A`)
  to prevent `#0D1117`-on-`#0F172A` seams once `--target=docs` Hero renders
  publish.

### ChaosDock multi-provider & OAuth configuration

`ChaosDock` offers a four-provider selector (**Gemini**, **OpenAI**, **Claude**,
**Grok**) grounded against `/chaos-index.json`:

- **Gemini**: Signs the visitor in with basic Google identity only (`openid email profile`) via Google Identity Services (GIS) and streams on the shared free daily tier through `/api/gemini-proxy` (backed by the Worker's `GEMINI_API_KEY` after verifying the Google token via `oauth2.googleapis.com/tokeninfo` `aud`/`azp` allowlist when Worker runtime `GOOGLE_OAUTH_CLIENT_ID` is set, plus `openidconnect.googleapis.com/v1/userinfo` fallback when `sub` is absent or the runtime var is unset), OR accepts a volatile in-memory personal Google AI Studio key directly to `generativelanguage.googleapis.com`.
- **OpenAI, Anthropic Claude, and xAI Grok**: Accept a user-supplied session API
  key (`sk-proj-...`, `sk-ant-...`, `xai-...`) held **exclusively in volatile
  JavaScript memory** (never persisted to `localStorage` or `sessionStorage`)
  and forwarded in-flight via `Authorization: Bearer` to the stateless
  Cloudflare Worker `/api/llm-proxy` route. The Worker enforces
  `ALLOWED_PROD_ORIGINS`, IP rate limiting, server-locked `CHAOS_SYSTEM_PROMPT`
  RAG grounding, and secret redaction on upstream error messages without ever
  logging, caching, or storing user keys.

Configure the public Google OAuth Web Client ID via GitHub Actions
**repository variables** (never repository secrets, and never store a
`client_secret` — GIS browser token clients do not use one):

```bash
gh variable set GOOGLE_OAUTH_CLIENT_ID --repo ShaftHQ/shafthq.github.io --body "<client-id>.apps.googleusercontent.com"
gh variable set GOOGLE_OAUTH_QUOTA_MODE --repo ShaftHQ/shafthq.github.io --body "user-project"
```

- `GOOGLE_OAUTH_CLIENT_ID`: Public Google Cloud OAuth 2.0 Web Application
  Client ID (`*.apps.googleusercontent.com`) provisioned in the dedicated
  ChaosDock GCP project with:
  - **Scopes**: Non-sensitive identity scopes only (`openid email profile`), so visitors never see unverified-app warnings, 100-user test caps, or GCP quota-project selection prompts.
  - **OAuth Consent Screen**: **External** user type, verified homepage
    (`https://docs.automatest.org/`), privacy/support links, and app branding
    (`Automatest / ChaosDock`).
  - **Authorized JavaScript Origins**: `https://docs.automatest.org`,
    `https://shafthq.github.io`, `https://shaft-engine.mohab-mohieeldeen.workers.dev`, `http://localhost:3000`, and
    `http://127.0.0.1:3000` (for Playwright/local `yarn serve`).
  - **Authorized Redirect URIs**: Leave empty for the GIS `initTokenClient`
    popup flow unless a PKCE redirect flow is added later.
- `GOOGLE_OAUTH_QUOTA_MODE` *(legacy/optional)*: Retained in workflow build vars (`user-project` or `peruserquota`) for backwards compatibility; ChaosDock OAuth uses identity-only `openid email profile` scopes and routes authenticated sessions through `/api/gemini-proxy`.
- `CHAOS_LLM_PROXY_URL` *(optional build override)*: Defaults to
  `https://shaft-engine.mohab-mohieeldeen.workers.dev/api/llm-proxy` (and derives `/api/gemini-proxy` on the same origin via `deriveGeminiProxyUrl()` / `new URL('/api/gemini-proxy', parsed.origin)`).
- `TURNSTILE_SECRET_KEY` *(optional Cloudflare Worker runtime secret)*: When set in the Worker runtime environment, both `/api/gemini-proxy` and `/api/llm-proxy` verify `turnstileToken` against `https://challenges.cloudflare.com/turnstile/v0/siteverify` and fail closed with HTTP `403` on missing tokens or upstream errors.
- **Worker rate limiting and index caching semantics** (`worker/index.js`):
  - Rate limits are **per-isolate in-memory sliding windows** (`20` requests per `60 s`, bounded by `MAX_IP_WINDOWS = 2000`). They are best-effort abuse guards per Cloudflare isolate rather than globally synchronized counters.
  - Client IP keys read `CF-Connecting-IP` with an `'0.0.0.0'` fallback when absent (for example direct non-Cloudflare local dev requests).
  - Authenticated `/api/gemini-proxy` calls enforce both the IP window and a per-user `user:${identity.sub}` window; callers supplying `X-Goog-User-Project` (`useUserProjectBearer`) skip `verifyGoogleIdentity` and the per-user window because requests forward the caller's bearer token and project upstream (IP rate limit still applies).
  - Non-`env.ASSETS` `chaos-index.json` fetches cache in memory with a `10 min` TTL (`INDEX_CACHE_TTL_MS`), dedupe concurrent refreshes via `inFlightProdIndex`, and fall back to the previously cached payload on transient upstream errors.

If `GOOGLE_OAUTH_CLIENT_ID` is unset in a build environment (for example an
unconfigured fork or local preview), the Gemini tab disables the **Sign in with
Google** button and promotes the personal Google AI Studio key flow. All four
GitHub Actions `yarn build` workflows (`deploy.yml`, `pr-build.yml`,
`a11y-nightly.yml`, and `update-sitemap.yml`) forward
`vars.GOOGLE_OAUTH_CLIENT_ID` and `vars.GOOGLE_OAUTH_QUOTA_MODE` so production
deploys, PR gates, and nightly `axe-core` scans audit the enabled OAuth DOM.

#### ChaosDock CSP & token isolation contract

The Cloudflare Workers `[assets]` operational mirror ships default security headers in `static/_headers` (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`, and `Content-Security-Policy` validated against `validateCspAllowsChaosGis()`). If `GTAG_TRACKING_ID` is enabled in a deployment, extend `static/_headers` to permit the Google Tag Manager / Analytics origins. Any CSP header, `<meta http-equiv="Content-Security-Policy">`, or Cloudflare rule deployed in front of the site must permit the exact GIS, Gemini, and Worker proxy endpoints used by `src/components/Chaos/useChaosGoogleSession.ts`:

- `script-src` / `script-src-elem`: `https://accounts.google.com/gsi/client`
- `connect-src`: `https://openidconnect.googleapis.com/v1/userinfo`,
  `https://generativelanguage.googleapis.com/v1beta/` (trailing slash required by CSP3 prefix matching for `/models` and `:streamGenerateContent`),
  `https://accounts.google.com`,
  `https://shaft-engine.mohab-mohieeldeen.workers.dev/api/gemini-proxy`, and
  `https://shaft-engine.mohab-mohieeldeen.workers.dev/api/llm-proxy`
- `frame-src`: `https://accounts.google.com`

Short-lived Google OAuth identity access tokens (`shafthq.chaos.google_oauth_v1`) stay
strictly in browser `sessionStorage` (never `localStorage`), are verified by
`/api/gemini-proxy` against `https://oauth2.googleapis.com/tokeninfo` (checking
`aud`/`azp` when Worker runtime `GOOGLE_OAUTH_CLIENT_ID` is set) with
`https://openidconnect.googleapis.com/v1/userinfo` fallback, and
are never forwarded upstream to `generativelanguage.googleapis.com`. All pasted BYOK API keys across
Gemini, OpenAI, Claude, and Grok stay strictly in volatile JavaScript heap
memory for the lifetime of the open tab (never written to `localStorage` or
`sessionStorage`) and are never logged to the console or persisted by the
Worker. If a content blocker blocks `gsi/client`, `ensureGisScript()` resets
and surfaces a graceful fallback alert promoting the volatile key flow.

#### Post-provisioning verification

After setting the repository variables, trigger and verify deployment:

```bash
gh variable list --repo ShaftHQ/shafthq.github.io
gh workflow run deploy.yml --repo ShaftHQ/shafthq.github.io
yarn test && yarn typecheck && yarn build && yarn test:playwright
yarn verify:live-oauth
```

`yarn verify:live-oauth` runs headless Playwright Chromium against both
`https://docs.automatest.org/` and `https://shafthq.github.io/`, opening
ChaosDock and asserting that **Sign in with Google** is visible and enabled on
the **Gemini** tab, `"Site Google OAuth Client ID is not configured yet."` is
absent, all four provider pills (**Gemini**, **OpenAI**, **Claude**, **Grok**)
render, and `https://accounts.google.com/gsi/client` loads with zero CSP or
console errors.

## Scheduled checks

- `.github/workflows/link-check.yml` runs lychee weekly (Monday) with
  `lychee.toml`. It never fails a PR; on broken external links it opens or
  updates one issue labelled `broken-links`, and closes it when a later run is
  clean. Internal links and anchors are enforced by `yarn build`.
- `.github/workflows/a11y-nightly.yml` builds the site and runs
  `scripts/a11y-sitewide.mjs` every night: axe (WCAG 2.2 A/AA) on every page in
  light and dark themes plus a 320px page-overflow sweep. The report is uploaded
  as an artifact, and one issue labelled `accessibility` is opened, updated, or
  closed. Run it locally against a served build with
  `node scripts/a11y-sitewide.mjs --base http://127.0.0.1:3000 --build build`.

## Egypt accessibility

If Egyptian users cannot open the guide, test both providers before changing
site code:

```bash
curl -4 -I https://docs.automatest.org/
curl -4 -I https://shaft-engine.mohab-mohieeldeen.workers.dev/chaos-index.json
curl -4 -i -X OPTIONS https://shaft-engine.mohab-mohieeldeen.workers.dev/api/gemini-proxy \
  -H "Origin: https://docs.automatest.org" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: content-type"
curl -4 -i -X OPTIONS https://shaft-engine.mohab-mohieeldeen.workers.dev/api/llm-proxy \
  -H "Origin: https://docs.automatest.org" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: content-type, authorization"
```

On 2026-06-23, Cairo probes on Link Egypt timed out against Netlify while
Cloudflare and GitHub Pages returned HTTP 200. The recovery path is to keep
users on `https://docs.automatest.org/` and let ChaosDock call the Cloudflare
Worker API with CORS enabled for that origin.

## Validation

```bash
yarn test
yarn typecheck
yarn build
yarn test:a11y
yarn test:playwright
```

The build fails on broken Markdown links and duplicated long prose or code
blocks. The Playwright suite covers desktop and mobile rendering, canonical
routes, code copying, and dark mode. The focused accessibility command audits
the built homepage in headless Playwright-managed Chromium with axe-core. It
does not depend on an installed browser or ChromeDriver. After changing the
Playwright version, run `yarn playwright install chromium` before the audit.

## Search and AutoBot

Local search runs on `@easyops-cn/docusaurus-search-local` (migrated from
`@cmfcmf/docusaurus-search-local` in issue #865 for better result relevance).
Exclusions are now declared at the source level via the plugin's `ignoreFiles`
option in `docusaurus.config.js`, instead of the old
`scripts/prune-search-index.mjs` post-build step (removed): it excludes only
`docs/archive/` from `build/search-index.json`. Maintainer docs stay indexed,
matching the #795 decision ("make docs/maintainers/ fully public").
Because search is static, it works anywhere the Docusaurus assets load.

AutoBot indexes Markdown and MDX by route and heading at startup, retrieves the
eight best chunks for each question, and caps injected documentation context at
80,000 characters. `yarn build` writes `static/chaos-index.json` (plus the
backward-compatible `static/autobot-index.json` alias); the Cloudflare Worker
fetches `chaos-index.json` at runtime, so ChaosDock does not depend on GitHub
Pages server-side code.
`EXCLUDED_DIRECTORIES` in `shared/docs-loader.mjs` excludes
`archive/` and `superpowers/` only -- `docs/maintainers/` is intentionally
included per #795 ("make docs/maintainers/ fully public"), and
`tests/docs-loader.test.js` asserts that inclusion; local search's
`ignoreFiles` matches. The public HTTP request and response contract remains
unchanged.

## Content changes

- Keep one canonical page per concept.
- Reuse commands and dependency snippets from `src/components/DocSnippets`.
- Put historical records under `docs/archive/`; archive routes are unlisted and
  emit `noindex`.
- Add redirects to the `plugin-client-redirects` config in
  `docusaurus.config.js` when replacing a public route.
- Coordinate public behavior changes with a linked SHAFT_ENGINE pull request.

## AI / search visibility

After a deploy that changes SEO, schema, `robots.txt`, or `llms.txt`:

1. Confirm homepage `<head>` still has `msvalidate.01` (Bing Webmaster) and `https://docs.automatest.org/robots.txt` still Allows GPTBot, OAI-SearchBot, ChatGPT-User, Google-Extended, PerplexityBot, ClaudeBot, Claude-SearchBot, Applebot-Extended, and bingbot (and still Disallows `/assets/`).
2. Confirm `https://docs.automatest.org/llms.txt` and `llms-full.txt` return HTTP 200.
3. Confirm `/search` HTML has `noindex` and is absent from `sitemap.xml`.
4. Confirm an unknown path returns HTTP 404 with `noindex`.
5. Spot-check homepage LD+JSON for `FAQPage`, `SoftwareApplication`, `Organization` (with Maven Central in `sameAs`), and `SoftwareSourceCode`.
6. Spot-check one docs page for `BreadcrumbList`.
7. Re-run AI-style queries (ChatGPT / Gemini / Perplexity / Claude / Grok) for "What is SHAFT_ENGINE test automation?" and note whether the user guide is cited.
