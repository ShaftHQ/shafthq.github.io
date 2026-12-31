<div align="center">

<p align="center">
  <a href="https://docs.automatest.org/#gh-light-mode-only"><img src="static/img/brand/automatest-lockup-light.svg#gh-light-mode-only" alt="Automatest" width="289" height="72"></a><a href="https://docs.automatest.org/#gh-dark-mode-only"><img src="static/img/brand/automatest-lockup-dark.svg#gh-dark-mode-only" alt="Automatest" width="289" height="72"></a>
</p>

<p align="center">
  <strong>Canonical docs portal for the Automatest ecosystem.</strong><br>
  Docusaurus v2.0 hub published at <a href="https://docs.automatest.org/">docs.automatest.org</a> covering Chaos Engine, SHAFT Engine, and companion tools.
</p>

<p align="center">
  <a href="https://docs.automatest.org/"><img src="https://img.shields.io/badge/docs-docs.automatest.org-005596?style=flat-square&labelColor=0F172A" alt="Live Docs"></a>
  <a href="https://docs.automatest.org/"><img src="https://img.shields.io/badge/portal-Docusaurus%20v2.0-00335C?style=flat-square&labelColor=0F172A" alt="Platform"></a>
  <a href="DESIGN_LANGUAGE.md"><img src="https://img.shields.io/badge/design-Caliber%20v2.1-C4162A?style=flat-square&labelColor=0F172A" alt="Design System"></a>
  <a href="https://www.automatest.org/"><img src="https://img.shields.io/badge/website-automatest.org-005596?style=flat-square&labelColor=0F172A" alt="Website"></a>
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/AutomatestHQ/.github/81038a2463cdfbf7af0df011f43d6778f7169019/profile/assets/heroes/shafthq.github.io/hero-light.gif#gh-light-mode-only"><img src="https://raw.githubusercontent.com/AutomatestHQ/.github/81038a2463cdfbf7af0df011f43d6778f7169019/profile/assets/heroes/shafthq.github.io/hero-light.gif#gh-light-mode-only" alt="Automatest Docs Portal live workflow demo" width="820" height="461"></a><a href="https://raw.githubusercontent.com/AutomatestHQ/.github/81038a2463cdfbf7af0df011f43d6778f7169019/profile/assets/heroes/shafthq.github.io/hero-dark.gif#gh-dark-mode-only"><img src="https://raw.githubusercontent.com/AutomatestHQ/.github/81038a2463cdfbf7af0df011f43d6778f7169019/profile/assets/heroes/shafthq.github.io/hero-dark.gif#gh-dark-mode-only" alt="Automatest Docs Portal live workflow demo" width="820" height="461"></a>
</p>

</div>

## Quickstart

### Deterministic (1-liner)

```bash
yarn install && yarn start
```

### Agentic (1-liner)

```text
Inspect this repository (Node.js 22, Yarn 1.22.22), install dependencies if needed, and run `yarn test && yarn build` to verify the docs portal without committing secrets.
```

## Ecosystem Hub

| Product | Role | Links |
| :--- | :--- | :--- |
| **Chaos Engine** | Provider-neutral Python 3.14 SDLC agentic harness across 10 AI hosts (8 hook-integrated + 2 instruction-only bots) | [Repo](https://github.com/AutomatestHQ/chaos-engine) · [Docs](https://docs.automatest.org/chaos/) |
| **SHAFT Engine** | Unified Java 25, `shaft-cli`, and `shaft-mcp` v2 E2E automation across Web, Mobile, API, Database, CLI, and Desktop | [Repo](https://github.com/AutomatestHQ/shaft) · [Docs](https://docs.automatest.org/shaft/) · [JavaDocs](https://automatesthq.github.io/shaft/) |
| **Chaos Control** | Multi-device desktop and mobile automation bridge with campaign leases and A11y/OculiX locators | [Repo](https://github.com/AutomatestHQ/chaos-control) |
| **Chaos Terminal** | Zero-trust mTLS 1.3 mobile and workstation terminal companion for live agentic sessions | [Repo](https://github.com/AutomatestHQ/chaos-terminal) |
| **Chaos Cut** | Local-first Remotion and FFmpeg vertical Short production pipeline | [Repo](https://github.com/AutomatestHQ/chaos-cut) |
| **Chaos Hub** | Local CI/CD and routine coordination hub across the Automatest stack | [Org](https://github.com/AutomatestHQ) |
| **Chaos VR** | 15-modality glasses engine and clean-room VR experiences | [Repo](https://github.com/AutomatestHQ/chaos-vr) · [Docs](https://docs.automatest.org/chaos/agents/chaos-vr-omni-experiences-and-minecraft-survival-vr) |
| **Automatest** | Hands-on SDET and agentic engineering masterclasses, workshops, and enterprise advisory | [Website](https://www.automatest.org/) |

All first-party marks, favicons, OpenGraph cards, and diagrams follow the **Caliber Design System v2.1** (`data-geometry="caliber-v1"`), pinned by SHA-256 in `static/img/brand/brand-manifest.json`.

## Verification

Requirements: Node.js 22 and Yarn (`1.22.22`).

```bash
yarn test
yarn build
yarn test:playwright
```

Broken Markdown links, duplicate content, retrieval tests, brand manifest verification, search exclusions, and rendering checks are release requirements.

## Contribute

Read [CONTRIBUTING.md](CONTRIBUTING.md) for checkout, local setup, validation, content, and pull request requirements. Public Chaos Engine and SHAFT Engine behavior changes should update this repository in the same delivery and link the corresponding pull request.

GitHub Pages publishes the canonical guide at [docs.automatest.org](https://docs.automatest.org/) (legacy `shafthq.github.io` returns HTTP 301). Cloudflare Workers hosts `/api/gemini-proxy` and can serve the static build as an operational mirror.

---

[Docs](https://docs.automatest.org/) · [Contributing](CONTRIBUTING.md) · [License](LICENSE) · [AutomatestHQ](https://github.com/AutomatestHQ) · [automatest.org](https://www.automatest.org/)
