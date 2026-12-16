# AI host configurations and thin pointers

Understand how ChaosEngine keeps CLAUDE.md, AGENTS.md, GEMINI.md, and IDE rules within the 9,500-byte always-loaded budget.

Canonical HTML: https://docs.automatest.org/chaos/agents/host-configs
Hub Index: https://docs.automatest.org/llms.txt

# AI host configurations and thin pointers

ChaosEngine keeps host instruction files small so every agent retains maximum context window for source code and test evidence.

## Thin pointer architecture

Each generated host entry file (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, `.cursor/rules/`, `.grok/rules/`, `opencode.json`) points to the shared ChaosEngine skill router instead of copying rules inline.

```bash
python3 .chaos-engine/install.py instructions --project .
```

## Budget enforcement

The `budget_gate` check enforces `always-loaded-budget <= 9,500` bytes. Store large domain docs in `skills/<name>/references/*.md` and load them on demand.

## Related

- [Single-page AI agent contract](/chaos/agents/)
- [Skill authoring and sync](/chaos/agents/skill-authoring-and-sync)
- [Configuration and environment](/chaos/reference/configuration-and-env)
