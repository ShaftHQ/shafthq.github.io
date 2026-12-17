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
[docs.automatest.org](https://docs.automatest.org/) (with legacy `shafthq.github.io` preserved under Option A).

GitHub Pages publishes the public guide for users. Cloudflare Workers hosts the
`/api/gemini-proxy` backend API that AutoBot calls from the browser and can also
serve the same static build as an operational mirror. Do not change Squarespace
DNS for this GitHub Pages recovery path.

## Local development

Use Node.js 20 and Yarn 1.22.22. Install the repository's version-matched
Chromium once after installing dependencies:

```bash
yarn install
yarn playwright install chromium
yarn start
```

Cloudflare Workers Builds uses `wrangler.toml`, builds with `yarn build`,
uploads `build/` through `[assets]`, and routes `/api/gemini-proxy` through
`worker/index.js`. Set `YARN_VERSION=1.22.22` and `GEMINI_API_KEY` in
Cloudflare environment variables; do not commit secrets.

GitHub Pages uses `.github/workflows/deploy.yml` and publishes `build/` as the
canonical public guide at `https://docs.automatest.org/`.

### ChaosDock OAuth configuration

`ChaosDock` connects directly from the visitor's browser to Google's Gemini
API using per-user Google Identity Services OAuth 2.0 or a personal Google AI
Studio key. Configure the public OAuth Web Client ID via GitHub Actions
repository variables (never secrets, since OAuth Client IDs are embedded in
client JS):

- `GOOGLE_OAUTH_CLIENT_ID`: Public Google Cloud OAuth 2.0 Web Client ID
  (`*.apps.googleusercontent.com`) with Authorized JavaScript Origins
  `https://docs.automatest.org`, `https://shafthq.github.io`, and `http://localhost:3000`, and **Generative
  Language API** + **Cloud Resource Manager API** enabled.
- `GOOGLE_OAUTH_QUOTA_MODE`: Set to `user-project` (default; uses
  `generative-language.retriever` + `x-goog-user-project`) or `peruserquota`
  (allowlisted `generative-language.peruserquota` scope).

Until `GOOGLE_OAUTH_CLIENT_ID` is set on the repository, the site disables the
**Sign in with Google** button and promotes the personal Google AI Studio key
flow.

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
curl -4 -I https://shaft-engine.mohab-mohieeldeen.workers.dev/autobot-index.json
curl -4 -i -X OPTIONS https://shaft-engine.mohab-mohieeldeen.workers.dev/api/gemini-proxy \
  -H "Origin: https://docs.automatest.org" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: content-type"
```

On 2026-06-23, Cairo probes on Link Egypt timed out against Netlify while
Cloudflare and GitHub Pages returned HTTP 200. The recovery path is to keep
users on `https://docs.automatest.org/` and let AutoBot call the Cloudflare Worker
API with CORS enabled for that origin.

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
80,000 characters. `yarn build` writes `static/autobot-index.json`; the
Cloudflare function fetches that static index at runtime, so AutoBot does not
depend on GitHub Pages server-side code.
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

