# Agentic AI & Dual-Era Stateless MCP 2026 Governance Guide

Zero-SaaS clean-room architecture and security guardrails distilled from 10 upstream agentic AI and MCP repositories (Wave AMX).

Canonical HTML: https://docs.automatest.org/chaos/agents/agentic-mcp-2026-governance-and-stateless-architecture
Hub Index: https://docs.automatest.org/llms.txt

# Agentic AI & Dual-Era Stateless MCP 2026 Governance Guide

This guide documents the **Wave AMX** clean-room architecture across all 10 active Automatest repositories. Every control is implemented with zero copied upstream code, `+0` third-party dependencies, and `+0 B` growth to `always-loaded-budget.json`.

:::info Status
The Wave `AMX` governance modules documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1502`](https://github.com/AutomatestHQ/chaos-engine/issues/1502), [`AutomatestHQ/chaos-cut#169`](https://github.com/AutomatestHQ/chaos-cut/issues/169), [`AutomatestHQ/chaos-control#418`](https://github.com/AutomatestHQ/chaos-control/issues/418), [`AutomatestHQ/shaft#8873`](https://github.com/AutomatestHQ/shaft/issues/8873), [`AutomatestHQ/chaos-terminal#374`](https://github.com/AutomatestHQ/chaos-terminal/issues/374), and [`AutomatestHQ/chaos-vr#145`](https://github.com/AutomatestHQ/chaos-vr/issues/145).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/agentic-mcp-2026-cleanroom-pipeline-light.svg"
    alt="Agentic AI and Dual-Era Stateless MCP 2026 Clean-Room Pipeline (Light Theme)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/agentic-mcp-2026-cleanroom-pipeline-dark.svg"
    alt="Agentic AI and Dual-Era Stateless MCP 2026 Clean-Room Pipeline (Dark Theme)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <figcaption>Figure 1: Pure-CSS dual-theme Caliber v2.1 pipeline lockup (CLS = 0.000).</figcaption>
</figure>

## Core Guarantees

- **Idempotent Interrupt Checkpoints**: Non-idempotent side effects are split before `interrupt()` calls, resumed via keyed `interrupt_id`, and persisted as JSON-only `"sync"`/`"exit"` checkpoints with dot-bounded namespace prefix checks (blocking `pickle`/`msgpack`/JSON revival deserialization vectors).
- **Confined Roots, Git End-of-Options & Bounded Fetch**: Enforces `realpath` + `--confine-roots` path confinement, git `--` end-of-options with URL credential scrubbing, `60.0s` fetch deadline, `64 KiB` encoded cap, max `4` concurrency, and `CalVer -> SemVer` downgrade pin rejection.
- **Dual-Era MCP Protocol**: Supports both `2025-11-25` Streamable HTTP (`Accept: application/json, text/event-stream`, RFC 8707 `resource` binding) and `2026-07-28` stateless MCP (`server/discover` and `_meta["io.modelcontextprotocol/protocolVersion"]`), blocking `_meta.ui.visibility == "hidden"` calls and capping pretty-print payloads at `256 KiB`.
- **Fail-Closed SSRF & Identity Isolation**: Blocks IPv4-mapped, SIIT, NAT64, 6to4, Teredo, and legacy IPv4-compatible SSRF addresses; defaults `propagate_identity=False` with bounded `jti` replay protection; enforces `127.0.0.1` loopback proxy auth.
- **Pre-Trust Hook/Env Firewall & Portable AgentSkills**: Blocks pre-trust repository hooks, base-URL or telemetry redirects, `.git`/shell-init escapes, `stop_hook_active > 8` loops, and frontmatter keys outside the 6 portable AAIF `agentskills.io` keys (`name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`).
- **Reverse-DNS Content-Addressed Metaregistry**: Stores pinned `server.json` records under `cas://sha256/<64hex>` with zero Postgres/Redis dependencies, `UAID_ALLOWED_DOMAINS` fail-closed federation, and SHA-256 `tools/list` rug-pull locking.
- **Hard-Firewalled Sources**: Excludes `anthropics/courses` (`CC-BY-NC-4.0`), `anthropics/claude-code` (Proprietary All-Rights-Reserved), `AlexMili/Awesome-MCP` unverified entries, and `modelcontextprotocol/servers-archived`.

## Clean-Room Security Control Matrix

| Control Surface | Primary Threat Blocked | Enforcement Contract |
| :--- | :--- | :--- |
| Pregel Checkpoint Store | `CVE-2026-27794`, `CVE-2026-28277`, `CVE-2026-48775`, `CVE-2026-71433` | JSON-only `"sync"`/`"exit"` checkpoints; keyed `interrupt_id`; dot-bounded namespace check |
| Confined FS & Git Tools | `CVE-2025-53109`, `CVE-2025-53110`, `CVE-2025-68143`..`68145` | `realpath` + `relative_to`; `--` end-of-options; URL credential scrub |
| Dual-Era MCP & Inspector | `CVE-2025-49596`, `GHSA-2qr3-gwqx-23xc`, `GHSA-6977-jcvm-w66h` | `127.0.0.1` loopback only; IPv6-embedded IPv4 SSRF decoder; `strict` exit `6` |
| Gateway & Federation | `CVE-2026-110278`, tool-description rug-pull & `<IMPORTANT>` injection | `propagate_identity=False`; bounded `jti` cache; `cas://sha256/<64hex>` SHA pin |
| Pre-Trust Hook Firewall | `CVE-2025-59536`, `CVE-2026-21852`, `CVE-2026-25723`, `CVE-2026-55607` | Headless `disableAllHooks: true`; fail-closed sandbox; `stop_hook_active <= 8` |

## Dual-Era MCP CI Gate Example

```json
{
  "wave": "AMX",
  "eras": ["2025-11-25", "2026-07-28"],
  "streamableAccept": "application/json, text/event-stream",
  "statelessDiscoverMethod": "server/discover",
  "loopbackBind": "127.0.0.1",
  "propagateIdentity": false,
  "maxPrettyPrintBytes": 262144,
  "fetchLimits": {
    "deadlineSeconds": 60,
    "encodedMaxBytes": 65536,
    "maxConcurrency": 4
  },
  "casScheme": "cas://sha256/<64hex>",
  "maxApprovals": 1
}
```

## Related

- [Daemonless MCP Policy & Code Intel](/chaos/guides/daemonless-mcp-policy-and-code-intel)
- [Agentic Harness Security Architecture](/chaos/guides/agentic-harness-security-architecture)
- [Tool Middleware & Egress Guards](/chaos/guides/tool-middleware-and-egress-guards)
- [Multi-Agent Gateway Security & Mobile Leases](/chaos/reference/multi-agent-gateway-security-and-mobile-leases)
