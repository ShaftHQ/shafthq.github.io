# Docs Authoring, Schema Parity, and Validation Reference

Detailed L3 reference for the `@automatest-docs` spoke (`ShaftHQ/shafthq.github.io`, published at `https://docs.automatest.org/`).

## 1. Repository Layout

- `docs-chaos/` — ChaosEngine guides, install flows, runtime references, and agent operating contracts (wired via `sidebarsChaos.js`).
- `docs-shaft/` — SHAFT Engine guides, features, integrations, and archived legacy pages (wired via `sidebarsShaft.js`).
- `docs/` — Shared top-level documentation content (wired via `sidebars.js`).
- `static/schemas/capture/` — Published JSON Schemas (`session-1.0`, `session-1.1`, `session-1.2`).
- `src/data/snippets.json` — Recurring executable commands rendered through `src/components/DocSnippets`.
- `scripts/` — Build, parity, schema export, and link-verification utilities.

## 2. Frontmatter & Sidebar Conventions

Every `.mdx` page in `docs-chaos/` should include:

```yaml
---
id: kebab-case-id
title: Concise page title
description: One-sentence summary for search and llms.txt indexing.
keywords: [keyword-one, keyword-two]
---
```

When adding a new page under `docs-chaos/`, add its doc ID (for example `agents/skill-forge-and-overlays`) to the appropriate sidebar array in `sidebarsChaos.js`. Keep heading anchors explicit only when deep-linking requires stability (for example `{/* #section-id */}`).

## 3. Capture Schema Parity

`static/schemas/capture/session-1.2.schema.json` must stay byte-identical to `shaft-capture/src/main/resources/schema/shaft-capture-session-1.2.schema.json` in `AutomatestHQ/shaft`. Verify digest parity with:

```bash
sha256sum static/schemas/capture/session-1.2.schema.json
```

Expected SHA-256 for `session-1.2`: `fce759b019f169d5e6bf024033db2d73dbc10c9a227c3119fec64573453c4213`.

## 4. Style & Safety Rules

- Read `DESIGN_LANGUAGE.md` before changing prose conventions, admonitions, or visible styling.
- Preserve AutoBot's HTTP contract, search exclusions, archive `noindex`, redirects, dark mode, reduced motion, semantic HTML, and copyable fenced code.
- Never include private repository names, personal filesystem paths, credentials, unsupported adoption numbers, or stale Java baselines.
- Never reference retired tooling (`deja`) or retired source paths (`SHAFT_ENGINE/tree/main/chaos-engine`).

## 5. Build & Validation Commands

Substantive docs changes:

```bash
yarn test
yarn typecheck
yarn build
yarn test:playwright
```

Targeted link and hygiene checks:

- `python3 scripts/check_llms_md_links.py` — pure-stdlib verifier for `llms.txt` indexes and `/md/*` Markdown mirrors.
- `node scripts/check-doc-duplicates.mjs` — catches duplicate doc identifiers.
- `node scripts/check-cli-parity.mjs` — verifies CLI documentation parity.
- `node scripts/export-chaos-reference.mjs --check` — checks ChaosEngine reference exports.
- `node tests/docs-quality.test.js` — checks frontmatter, links, and doc quality rules.
- `yarn test:a11y` — run after UI/visual homepage changes (requires `yarn build` first).
