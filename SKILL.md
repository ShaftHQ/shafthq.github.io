---
name: automatest-docs
description: "Use when editing or verifying docs.automatest.org Docusaurus pages, sidebars, schemas, or Chaos/SHAFT guides. Do NOT use for core Java or runtime code."
license: Apache-2.0
---

# `@automatest-docs` Spoke Router

Canonical documentation hub for `https://docs.automatest.org/` covering ChaosEngine (`AutomatestHQ/chaos-engine`) and SHAFT Engine (`AutomatestHQ/shaft`).

## Quick Routing

| Task | Read First |
| --- | --- |
| Authoring rules, tone, and Docusaurus build/test commands | [references/docs-authoring-and-validation.md](references/docs-authoring-and-validation.md) |
| Repository defaults and negative guardrails | [AGENTS.md](AGENTS.md) |
| Palette, typography, admonitions, and prose style | [DESIGN_LANGUAGE.md](DESIGN_LANGUAGE.md) |
| ChaosEngine docs & sidebar | [sidebarsChaos.js](sidebarsChaos.js), `docs-chaos/` |
| SHAFT Engine docs & sidebar | [sidebarsShaft.js](sidebarsShaft.js), `docs-shaft/` |
| Published capture session schema (`1.2`) | [static/schemas/capture/session-1.2.schema.json](static/schemas/capture/session-1.2.schema.json) |
| `llms.txt` / `/md/*` mirror link verifier | [scripts/check_llms_md_links.py](scripts/check_llms_md_links.py) |

## Non-Negotiable Rules

1. **One canonical page per concept** — merge overlaps rather than duplicating prose or snippets.
2. **Source-backed claims only** — verify APIs, CLI flags, schemas, and versions against executable engine source.
3. **Public & brand-neutral** — never publish private repository names, local workstation paths, secrets, or hardcoded "latest" versions.
4. **Stay in scope** — do not edit core Java or runtime harness source from this repository.
5. **Run verification before delivery** — follow the checks in [references/docs-authoring-and-validation.md](references/docs-authoring-and-validation.md).
