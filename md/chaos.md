# ChaosEngine — Autonomous SDLC Agentic Engineering Harness

Portable Python 3.14 stdlib SDLC harness governing planning, Graphify/MemPalace retrieval, 5-stage lifecycle hooks, and adversarial review across 10 AI hosts (8 hook-integrated + 2 instruction-only).

Canonical HTML: https://docs.automatest.org/chaos
Hub Index: https://docs.automatest.org/llms.txt

# ChaosEngine overview

ChaosEngine ([`AutomatestHQ/chaos-engine`](https://github.com/AutomatestHQ/chaos-engine)) is an MIT-licensed, provider-neutral Python 3.14 engineering harness for coding agents built by [Automatest](https://www.automatest.org/) alongside [SHAFT Engine](/shaft/) (`AutomatestHQ/shaft`) and [ChaosTerminal](https://github.com/AutomatestHQ/chaos-terminal) (`AutomatestHQ/chaos-terminal`). It installs canonical skills, host adapters, and local context stores (`Graphify`, `MemPalace`, and `Memory`) so all 10 supported AI hosts (8 hook-integrated: Claude Code, Codex CLI, Gemini CLI, Grok CLI, GitHub Copilot, Cursor, Antigravity, and OpenCode; plus instruction-only Grok-Bot and OpenBot) follow the same research, planning, verification, and adversarial review discipline.

:::info Disambiguation
ChaosEngine is an SDLC engineering harness for coding agents. It is not the 1993 Bitmap Brothers game *The Chaos Engine*, and it is not fault-injection chaos-engineering tooling.
:::

![ChaosEngine Live Plan TUI and 5-Stage Hook Gates](/img/animations/chaosengine-sdlc-hero-animated.svg)

## Install in one command

Run the rootless installer from your workspace or home directory:

```bash
curl -fsSL "https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.sh" | bash
```

```powershell
irm "https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.ps1" | iex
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

<img
  src="/img/chaos/multi-repo-context-map.svg"
  width="960"
  height="360"
  alt="Three-tier Automatest multi-repo context map linking ChaosEngine, ChaosControl, and ChaosHub to SHAFT Engine, ChaosTerminal, and MCP/CLI host adapters, backed by the User Guide, llms.txt indexes, and CI verification gates."
  decoding="async"
  style={{ maxWidth: '100%', height: 'auto' }}
/>

<img
  src="/img/diagrams/chaos-ecosystem-axonometric-light.svg"
  width="960"
  height="540"
  alt="Exploded 2:1 axonometric diagram of the three-tier Automatest ecosystem (light theme): ten AI coding hosts above ChaosEngine hooks and guards above runtime engines and documentation hub."
  decoding="async"
  className="ce-diagram-light"
/>

<img
  src="/img/diagrams/chaos-ecosystem-axonometric-dark.svg"
  width="960"
  height="540"
  alt="Exploded 2:1 axonometric diagram of the three-tier Automatest ecosystem (dark theme): ten AI coding hosts above ChaosEngine hooks and guards above runtime engines and documentation hub."
  decoding="async"
  className="ce-diagram-dark"
/>

| Path | Responsibility | Guide |
| :--- | :--- | :--- |
| `docs-chaos/walkthroughs/` | Smoke-first setup, scope comparison, and IDE/host tours | [First 5 minutes](/chaos/walkthroughs/first-5-minutes) |
| `docs-chaos/reference/` | Installer, runtime tool, hooks, prompt/tool surface, config, and skills | [Prompt & tool surface](/chaos/reference/prompt-and-tool-surface) |
| `docs-chaos/agents/` | Single-page operating contract, host configs, and skill sync | [Agent contract](/chaos/agents/) |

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
