# IDE and CLI host tour

Tour how ChaosEngine activates 10 AI CLI and IDE hosts with thin pointer files and native lifecycle hooks.

Canonical HTML: https://docs.automatest.org/chaos/walkthroughs/ide-and-host-tour
Hub Index: https://docs.automatest.org/llms.txt

# IDE and CLI host tour

Chaos Engine activates thin entry adapters across 10 AI coding hosts while keeping your `always-loaded-budget` under `9,500` bytes.

## Supported hosts and entry files

| Host | Generated Adapter / Pointer | Native Hook Support |
| :--- | :--- | :--- |
| Claude Code | `CLAUDE.md` + `.claude/settings.json` | Full `SessionStart` / `PreToolUse` / `PostToolUse` |
| Codex CLI | `AGENTS.md` + `.codex/` | Shell wrapper + `tool.py entry` |
| Gemini CLI | `GEMINI.md` + `.gemini/settings.json` | Lifecycle hooks + MCP |
| GitHub Copilot | `.github/copilot-instructions.md` | Instruction pointer + MCP |
| Cursor | `.cursor/rules/` | Rule pointer + MCP |
| Antigravity | `.gemini/antigravity-cli/` | Built-in skills + hooks |
| Grok CLI | `.grok/rules/` | Rule pointer + MCP |
| OpenCode | `opencode.json` + skills | Adapter + MCP |
| Grok-Bot | Automated bot adapter | Headless contract |
| OpenBot | Portable adapter | `tool.py entry` |

## Inspect generated instructions without modifying files

```bash
python3 .chaos-engine/install.py instructions --project .
```

## Related

- [Host configuration details](/chaos/agents/host-configs)
- [Hooks and lifecycle](/chaos/reference/hooks-and-lifecycle)
- [Install quickstart](/chaos/install/quickstart)
