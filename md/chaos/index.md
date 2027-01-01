# ChaosEngine — Autonomous SDLC Agentic Engineering Harness

Portable Python 3.14 stdlib SDLC harness governing planning, Graphify/MemPalace retrieval, 5-stage lifecycle hooks, and adversarial review across 10 AI hosts (8 hook-integrated + 2 instruction-only).

Canonical HTML: https://docs.automatest.org/chaos
Hub Index: https://docs.automatest.org/llms.txt

# Chaos Engine overview

Chaos Engine ([`AutomatestHQ/chaos-engine`](https://github.com/AutomatestHQ/chaos-engine)) is an MIT-licensed, provider-neutral Python 3.14 engineering harness for coding agents built by [Automatest](https://www.automatest.org/) alongside [SHAFT Engine](/shaft/) (`AutomatestHQ/shaft`) and [Chaos Terminal](https://github.com/AutomatestHQ/chaos-terminal) (`AutomatestHQ/chaos-terminal`). It installs canonical skills, host adapters, and local context stores (`Graphify`, `MemPalace`, and `Memory`) so all 10 supported AI hosts (8 hook-integrated: Claude Code, Codex CLI, Gemini CLI, Grok CLI, GitHub Copilot, Cursor, Antigravity, and OpenCode; plus instruction-only Grok-Bot and OpenBot) follow the same research, planning, verification, and adversarial review discipline.

:::info Disambiguation
Chaos Engine is an SDLC engineering harness for coding agents. It is not the 1993 Bitmap Brothers game *The Chaos Engine*, and it is not fault-injection chaos-engineering tooling.
:::

![Chaos Engine Live Plan TUI and 5-Stage Hook Gates](/img/animations/chaosengine-sdlc-hero-animated.svg)

## Install in one command

Run the rootless installer from your workspace or home directory:

```bash
curl -fsSL "https://docs.automatest.org/install" | sh
```

```powershell
irm "https://docs.automatest.org/install" | iex
```

Verify the installation with the deterministic doctor probe:

```bash
python3 .chaos-engine/install.py doctor --project . --json
```

## Five pillars

| Pillar | Purpose | Runtime Command |
| :--- | :--- | :--- |
| `caveman=ultra` | Dense fragments between agents; clear prose for humans | Set in session state |
| `ponytail=ultra` | Smallest change inside the design boundary | Set in session state |
| `Graphify` | AST symbol and call-graph index before broad search | `python3 .chaos-engine/tool.py graphify query "<symbol>"` |
| `MemPalace` | Episodic session recall across prior decisions | `python3 .chaos-engine/tool.py mempalace search "<topic>"` |
| `Memory` | Durable typed rules and environment memory | `python3 .chaos-engine/tool.py env-memory` |

## Ecosystem context map

Switch across all six Automatest products and compare Linux, macOS, WSL2, and Windows PowerShell quick-start verification commands:

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-dark"
    src="/img/chaos/automatest-ecosystem-architecture-dark.svg"
    alt="Automatest ecosystem architecture connecting Chaos Engine, SHAFT Engine, Chaos Cut, Chaos Control, Chaos Terminal, and Chaos VR (dark theme)"
    width="840"
    height="320"
    decoding="async"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    className="caliber-only-light"
    src="/img/chaos/automatest-ecosystem-architecture-light.svg"
    alt="Automatest ecosystem architecture connecting Chaos Engine, SHAFT Engine, Chaos Cut, Chaos Control, Chaos Terminal, and Chaos VR (light theme)"
    width="840"
    height="320"
    decoding="async"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

<img
  src="/img/chaos/multi-repo-context-map.svg"
  width="960"
  height="360"
  alt="Three-tier Automatest multi-repo context map linking Chaos Engine, Chaos Control, and Chaos Hub to SHAFT Engine, Chaos Terminal, and MCP/CLI host adapters, backed by the User Guide, llms.txt indexes, and CI verification gates."
  decoding="async"
  style={{ maxWidth: '100%', height: 'auto' }}
/>

<img
  src="/img/diagrams/chaos-ecosystem-axonometric-light.svg"
  width="960"
  height="740"
  alt="Exploded 2:1 axonometric diagram of the three-tier Automatest ecosystem (light theme): ten AI coding hosts above Chaos Engine hooks and guards above runtime engines and documentation hub."
  decoding="async"
  className="ce-diagram-light"
/>

<img
  src="/img/diagrams/chaos-ecosystem-axonometric-dark.svg"
  width="960"
  height="740"
  alt="Exploded 2:1 axonometric diagram of the three-tier Automatest ecosystem (dark theme): ten AI coding hosts above Chaos Engine hooks and guards above runtime engines and documentation hub."
  decoding="async"
  className="ce-diagram-dark"
/>

| Path | Responsibility | Guide |
| :--- | :--- | :--- |
| `docs-chaos/walkthroughs/` | Smoke-first setup, scope comparison, and IDE/host tours | [First 5 minutes](/chaos/walkthroughs/first-5-minutes) |
| `docs-chaos/reference/` | Installer, runtime tool, hooks, prompt/tool surface, config, and skills | [Prompt & tool surface](/chaos/reference/prompt-and-tool-surface) |
| `docs-chaos/agents/` | Single-page operating contract, host configs, and skill sync | [Agent contract](/chaos/agents/) |
| `docs-chaos/vr/` | Kid-safe CardoO VR Max cinema, `xtool` iOS `.ipa`, `ADR-001`..`007`, and COPPA safety | [Chaos VR overview](/chaos/vr/) |

## Automatest ecosystem repository navigation

The Automatest portfolio spans 9 public open-source repositories (plus org profile repos) and 5 private enterprise and overlay repositories kept outside public source trees:

| Surface | Public Repository / Scope | Documentation Hub |
| :--- | :--- | :--- |
| **Chaos Engine** | [`AutomatestHQ/chaos-engine`](https://github.com/AutomatestHQ/chaos-engine) | [Overview](/chaos/) and [AI Agents](/chaos/agents/) |
| **SHAFT Engine** | [`AutomatestHQ/shaft`](https://github.com/AutomatestHQ/shaft) | [SHAFT Docs](/shaft/) and [Java API](/shaft/reference/java-api/) |
| **Chaos Control** | [`AutomatestHQ/chaos-control`](https://github.com/AutomatestHQ/chaos-control) | [Fleet Mesh and Shared Remote UI](/chaos/guides/chaos-control-fleet-mesh-and-shared-remote-ui) |
| **Chaos Terminal** | [`AutomatestHQ/chaos-terminal`](https://github.com/AutomatestHQ/chaos-terminal) | [Chaos Terminal Guide](/chaos/guides/chaosterminal) |
| **Chaos Cut** | [`AutomatestHQ/chaos-cut`](https://github.com/AutomatestHQ/chaos-cut) | [Chaos Cut Studio Overview](/chaos/studio/chaos-cut-overview) |
| **Chaos VR** | [`AutomatestHQ/chaos-vr`](https://github.com/AutomatestHQ/chaos-vr) | [Chaos VR Docs](/chaos/vr/) |
| **Documentation Portal** | [`AutomatestHQ/docs`](https://github.com/AutomatestHQ/docs) | [Portal Home](/) and [`llms.txt`](https://docs.automatest.org/llms.txt) |
| **Automatest Shop Demo** | [`AutomatestHQ/automatest-shop-demo`](https://github.com/AutomatestHQ/automatest-shop-demo) | [Try Automatest Sandbox](/try) |
| **Org Profiles (`2` repos)** | [`AutomatestHQ/.github`](https://github.com/AutomatestHQ) and [`ShaftHQ/.github`](https://github.com/ShaftHQ) | Organization standards and legacy preservation |
| **Private Enterprise and Overlays (`5` repos)** | Self-hosted **Chaos Hub**, private brand kits, site mirror, and course overlays | [Chaos Hub Companion](/chaos/guides/chaoshub-web-and-mobile-companion) and [Project vs User Scope](/chaos/walkthroughs/project-vs-user-scope) |

## 5-Layer `ChaosBrain` & Mechanical Hook Architecture

| Layer | Component | Scope / Guarantee |
| :--- | :--- | :--- |
| `1. Graphify` | Commit-indexed AST/call graph | Symbol, caller, and impact lookup before broad file reads |
| `2. MemPalace` | Commit-indexed semantic store | Temporal KG triples and prior session recall |
| `3. Native Memory` | `.memory/` declarative invariants | Always-loaded rules, decisions, and guardrails |
| `4. 4-Pillar Domain Wiki` | `business/`, `product/`, `technology/`, `decisions/` | Typed living wiki with `technology_arm` fingerprint |
| `5. Skill Tree` | On-demand progressive capability graph | Task-scoped procedures loaded only when matched |

- **Retrieve-Before-Read:** `retrieve_justification.py` requires querying Graphify, MemPalace, and the Domain Vault before wide scans.
- **L1 Budget & Gates:** Always-loaded L1 budget stays `<= 9,500 B` (`9.5 KB` / `9.28 KiB`, baseline `7,083 B`); `PreToolUse` safety gates fail closed with `exit 2`.

## Common questions

{chaosEngineFaqs.map((faq) => (
  <details key={faq.id} {...(faq.rtl ? { dir: 'rtl', lang: 'ar' } : {})}>
    <summary>{faq.question}</summary>
    <p>{faq.answerText}</p>
  </details>
))}

## Related

- [First 5 minutes walkthrough](/chaos/walkthroughs/first-5-minutes)
- [Install quickstart](/chaos/install/quickstart)
- [Prompt, hook, and tool surface reference](/chaos/reference/prompt-and-tool-surface)
- [Installer CLI reference](/chaos/reference/installer-cli)
- [Single-page AI agent contract](/chaos/agents/)
