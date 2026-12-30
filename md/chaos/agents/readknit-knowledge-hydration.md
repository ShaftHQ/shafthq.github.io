# ReadKnit knowledge hydration

Four-stage CLI, MCP, and browser-rendered docs & dependency hydration across ChaosEngine, SHAFT, ChaosControl, ChaosTerminal, ChaosCut, and docs.automatest.org.

Canonical HTML: https://docs.automatest.org/chaos/agents/readknit-knowledge-hydration
Hub Index: https://docs.automatest.org/llms.txt

# ReadKnit knowledge hydration

Hydrates external documentation portals and 5-ecosystem dependency corpora (full official user guides + version-pinned source code) into verified packs across **Chaos Engine**, **SHAFT**, **Chaos Control**, **Chaos Terminal**, **Chaos Cut**, and **docs.automatest.org**, clean-room adapting patterns from both **ReadKnit/rknit** CLI/MCP and **ReadKnit/chrome-extension**.

<img src="/img/chaos/readknit-knowledge-hydration.svg" alt="ReadKnit 4-stage pipeline" width="780" height="272" loading="lazy" decoding="async" />

## Four-stage pipeline

1. **Discover & Gate** — Canonicalize URLs, enforce SSRF blocklist, honor `robots.txt` `Content-Signal` and `/.well-known/tdmrep.json` AI reservations, ban `.js` plugins, and allow only `MIT`, `Apache-2.0`, `BSD-2-Clause`, `BSD-3-Clause`, `CC-BY-4.0`, `CC0-1.0`.
2. **Fetch & Normalize** — Escalate cleanly from Static HTTP to SHAFT BiDi (`--remote-debugging-pipe` / Shadow DOM + `<slot>` flattening + TeX math preservation) or Chaos Control auth session (`MAX_APPROVALS = 1`); keep fenced code, `$$...$$` math, and GFM tables intact.
3. **Quarantine & Verify** — Stage dual-arm outputs (`product_domain` vs `technical_wiki` + `raw/deps/<eco>/<pkg>/<ver>`) as `trust: quarantined` until checksum/SPDX pass; publish `0600` even-`seq` seqlock snapshots for **Chaos Terminal**.
4. **Consume & Narrate** — **Chaos Engine** serves read-only MCP/FTS excerpts (`>= 2`-char symbol tokens); **Chaos Cut** emits `chaoscut-doc-beats/1` beats; **docs.automatest.org** publishes audited MDX.

## Fetch thresholds & surfaces

| Surface | Tier / Role | Guardrail |
| --- | --- | --- |
| **Chaos Engine** | Static HTTP, 5-ecosystem dep hydrator & retrieval | Public docs & registry sources; SSRF blocklist, no `.js` plugins |
| **SHAFT** | Headless BiDi & Shadow DOM serializer | SPA DOM hydration, KaTeX/MathJax TeX extraction, isolated context |
| **Chaos Control** | Auth session, TDM & MCP bridge guard | SSO portals (`MAX_APPROVALS = 1`), `Retry-After <= 60s`, `512 KiB` MCP cap |
| **Chaos Terminal** | Mobile HUD probe | `0600` `O_NOFOLLOW` seqlock + 4-color badges + `mcp_mode` |
| **Chaos Cut** | Lesson planner | Atomic code, math, and table beats + SPDX receipt |
| **docs.automatest.org** | Portal | Audited MDX + zero-CLS theme-aware SVG |

## Firewalls

- **`.js` plugins**: Never executed during hydration (`EXECUTABLE_JS_PLUGIN_FORBIDDEN`).
- **SSRF & Open Debug Ports**: Loopback, link-local, RFC 1918, and metadata IPs blocked; headless rendering uses pipe transport rather than open TCP debug ports.
- **AI Reservations & Courtesy**: `Content-Signal: ai-train=no|ai-input=no` and `tdmrep.json` (`tdm-reservation: 1`) hold items in quarantine; origins exceeding `Retry-After > 60s` or `5` consecutive refusals trip the circuit breaker.
- **SPDX**: `AGPL-3.0`, `GPL-*`, `CC-BY-NC*`, `NOASSERTION` emit `RED_SPDX_OR_SSRF_BLOCKED`.
- **Quarantine**: Unverified items stay `trust: quarantined` (`AMBER_QUARANTINE_PENDING`).

## Verify locally

```bash
# Run ReadKnit docs, sidebar, llms, and SVG contract checks
node --test tests/readknit-knowledge-hydration-docs.test.mjs
```

## Related

- [Docs discovery, ephemeral auth, and triage](/chaos/guides/docs-discovery-ephemeral-auth-and-triage)
- [CodeGraph hybrid intelligence](/chaos/agents/codegraph-hybrid-intelligence)
- [Model weights and three-axis SPDX compliance](/chaos/governance/model-weights-spdx)
