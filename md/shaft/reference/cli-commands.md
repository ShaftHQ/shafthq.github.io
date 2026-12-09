# shaft-cli v2 command reference

Drive SHAFT Engine in stateless AppCDS (<300ms) or persistent --session daemon mode for web, API, DB, doctor, setup, triage, and heal.

Canonical HTML: https://shafthq.github.io/shaft/reference/cli-commands
Hub Index: https://shafthq.github.io/llms.txt

# `shaft-cli` v2 command reference

Use `shaft-cli --stateless` (`< 300 ms` startup via AppCDS, zero MCP schema overhead) for single-shot API, database, doctor, triage, and heal commands, or `--session <name>` for multi-step interactive browser and mobile work.

## Command modes

| Mode | Command Pattern | Best For |
| :--- | :--- | :--- |
| Stateless (`< 300 ms`) | `shaft-cli --stateless <cmd>` | `doctor`, `triage`, `heal`, `setup`, single API/DB checks |
| Persistent Session | `shaft-cli --session <name> web navigate <url> --headed` | Multi-step Web, Mobile, and Desktop exploration |
| Tool Discovery | `shaft-cli tools --json` | Enumerating live v2 surface tools and schemas |

## Diagnostics and healing

`shaft-cli --stateless doctor --json`

```bash
shaft-cli --stateless doctor --json
shaft-cli --stateless triage target/allure-results --json
shaft-cli --stateless heal --apply
```

## Install CLI and skills

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/ShaftHQ/SHAFT_ENGINE/main/scripts/mcp/install-shaft-agentic-tools.ps1 | iex; Install-ShaftMcp -Arguments @('--install-shaft-skills')"
```

```bash
curl -fsSL https://raw.githubusercontent.com/ShaftHQ/SHAFT_ENGINE/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --install-shaft-skills
```

## Related

- [MCP tools v2 reference](/shaft/reference/mcp-tools)
- [MCP and CLI agent playbooks](/shaft/agents/mcp-and-cli-playbooks)
- [Troubleshooting](/shaft/troubleshooting/)
