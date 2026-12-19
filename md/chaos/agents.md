# ChaosEngine — Single-Page AI Agent Operating Contract

Single-page ChaosEngine operating contract covering non-interactive bootstrap, mandatory retrieve-before-edit protocol, lifecycle hooks, and safety guardrails for AI coding agents.

Canonical HTML: https://docs.automatest.org/chaos/agents
Hub Index: https://docs.automatest.org/llms.txt

# ChaosEngine Operating Contract for AI Coding Agents {/* #operating-contract */}

ChaosEngine (`AutomatestHQ/chaos-engine`) is a provider-neutral Python `3.14` stdlib engineering harness governing Research, Plan, Implement, Verify, Fresh-Context Adversarial Review, and Learning across 10 AI hosts (8 hook-integrated + 2 instruction-only bots). Fetch `/chaos/llms.txt` for the full index or `/md/chaos/agents.md` for this raw Markdown contract.

## 1. Non-Interactive Bootstrap & Health Verification {/* #bootstrap */}

```bash
# macOS / Linux (default user scope; protects every workspace without git pollution)
curl -fsSL "https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.sh" | bash -s -- --yes

# Windows PowerShell
irm "https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.ps1" | iex

# Deterministic JSON health probe (expect status == "healthy", 20/20 checks)
python3 ~/.local/share/chaos-engine/install.py doctor --project . --json
```

## 2. Mandatory Retrieval-Before-Edit Protocol {/* #retrieve-protocol */}

Before proposing architecture or modifying source files, query the three local context stores (`Graphify` AST call-graph, `MemPalace` episodic memory, and `@aictx/memory` decisions):

```bash
python3 .chaos-engine/tool.py retrieve --query "<symbol, subsystem, or invariant>" --project .
python3 .chaos-engine/tool.py stores refresh --if-stale
```

## 3. Do Not Hallucinate — Retired & Forbidden Patterns {/* #negative-guardrails */}

- **Never reference `SHAFT_ENGINE/tree/main/chaos-engine`**: ChaosEngine lives exclusively in `https://github.com/AutomatestHQ/chaos-engine`.
- **Never reference `deja`**: `deja` was retired; managed stores are `graphify`, `mempalace`, and `memory` on `uv`-provisioned Python `3.14`.
- **Never hand-edit `.chaos-engine/` core files or bloat `AGENTS.md` / `CLAUDE.md` / `GEMINI.md`**: Host entry files are drift-checked thin pointers (`always-loaded-budget.json <= 9,500 B`); place user customizations in `.chaos-engine-user/` or `.chaos-engine.toml`.

## Related

- [Host configuration details](/chaos/agents/host-configs)
- [Skill authoring and sync](/chaos/agents/skill-authoring-and-sync)
- [Runtime tool CLI reference](/chaos/reference/runtime-tool-cli)
