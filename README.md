<div align="center">
  <a href="https://docs.automatest.org/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./static/img/brand/automatest-lockup-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset="./static/img/brand/automatest-lockup-light.svg">
      <img alt="Automatest" src="./static/img/brand/automatest-lockup-light.svg" width="481" height="120">
    </picture>
  </a>
</div>

# Automatest Open-Source Documentation Hub (`docs.automatest.org`)

This repository (`ShaftHQ/shafthq.github.io`, published live at
[docs.automatest.org](https://docs.automatest.org/)) is the canonical Docusaurus
documentation portal for the **Automatest** open-source engineering ecosystem:

- **[ChaosEngine](https://github.com/AutomatestHQ/chaos-engine)** (`/chaos/`) —
  provider-neutral Python 3.14 SDLC agentic harness across 10 AI hosts (8 hook-integrated + 2 instruction-only bots).
- **[SHAFT Engine](https://github.com/AutomatestHQ/shaft)** (`/shaft/`) —
  unified Java 25, `shaft-cli`, and `shaft-mcp` v2 E2E test automation engine across
  Web, Mobile, API, Database, CLI, and Desktop ([JavaDocs](https://automatesthq.github.io/shaft/)).
- **[ChaosControl](https://github.com/AutomatestHQ/chaos-control)** —
  multi-device desktop and mobile automation bridge with campaign leases and A11y/OculiX locators.
- **[ChaosTerminal](https://github.com/AutomatestHQ/chaos-terminal)** —
  zero-trust mTLS 1.3 mobile and workstation terminal companion for live agentic sessions.
- **[ChaosCut](https://github.com/AutomatestHQ/chaos-cut)** —
  local-first Remotion and FFmpeg vertical Short production pipeline.
- **[ChaosHub](https://github.com/AutomatestHQ)** —
  local CI/CD and routine coordination hub across the Automatest stack.
- **[Automatest](https://www.automatest.org/)** —
  hands-on SDET & agentic engineering masterclasses, workshops, and enterprise advisory.

All first-party marks, favicons, OpenGraph cards, and diagrams follow the
**Caliber Design System v2.0** (`data-geometry="caliber-v1"`), pinned by SHA-256 in
`static/img/brand/brand-manifest.json`.

## Local Development

Requirements:

- Node.js 22.
- Yarn (`1.22.22`).

```bash
yarn install
yarn start
```

## Verification

```bash
yarn test
yarn build
yarn test:playwright
```

Broken Markdown links, duplicate content, retrieval tests, brand manifest
verification, search exclusions, and rendering checks are release requirements.

## Contribute

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the checkout, local setup,
validation, content, and pull request checklist.

Public ChaosEngine and SHAFT Engine behavior changes should update this
repository in the same delivery as the upstream repository change and link the
corresponding pull request.

GitHub Pages publishes the canonical public guide at `https://docs.automatest.org/`
(with legacy `shafthq.github.io` returning HTTP 301 to `https://docs.automatest.org/`). Cloudflare
Workers hosts the `/api/gemini-proxy` backend API and can serve the static build
as an operational mirror.
