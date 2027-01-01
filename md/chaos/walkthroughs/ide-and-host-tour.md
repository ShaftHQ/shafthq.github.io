# IDE and CLI host tour

Tour how Chaos Engine activates 12 supported hosts (8 core hooked CLIs + 4 hookless/hybrid adapters) with thin pointers and lifecycle hooks.

Canonical HTML: https://docs.automatest.org/chaos/walkthroughs/ide-and-host-tour
Hub Index: https://docs.automatest.org/llms.txt

# IDE and CLI host tour

Chaos Engine activates thin entry adapters across 12 supported hosts (8 core hooked CLIs + 4 hookless/hybrid adapters) while keeping your `always-loaded-budget` under `9,500` bytes.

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
| Grok-Bot | Automated bot adapter | Headless MCP + webhook contract |
| OpenBot | Portable adapter | `tool.py entry` + `chaos-gate-mcp` |
| Aider | `.aider.conf.yml` | Read-only pins + `verify-turn --host aider` |
| Muse / IDE Adapters (`Crush`, `Goose`, `Windsurf`, `Zed`, `Cline`, `Roo`, `Junie`) | Thin-pointer & MCP adapters | Hookless / hybrid MCP & rule gates |

## Inspect generated instructions without modifying files

```bash
python3 .chaos-engine/install.py instructions --project .
```

## Related

- [Host configuration details](/chaos/agents/host-configs)
- [Hooks and lifecycle](/chaos/reference/hooks-and-lifecycle)
- [Install quickstart](/chaos/install/quickstart)
