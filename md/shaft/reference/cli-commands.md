# shaft-cli v2 command reference

Drive SHAFT Engine in stateless AppCDS (<300ms) or persistent --session daemon mode for web, API, DB, doctor, setup, triage, and heal.

Canonical HTML: https://docs.automatest.org/shaft/reference/cli-commands
Hub Index: https://docs.automatest.org/llms.txt

# `shaft-cli` v2 command reference

Use `--stateless` on supported in-process subcommands (`api`, `db`, `file`, `terminal`, `properties`, `visual`, `tools`, `project init-ci`) for `< 300 ms` AppCDS execution without booting a child MCP JVM, `--stdio-ok` for one-shot MCP-backed commands (`doctor`, `healer`), `--session <name>` for multi-step interactive browser and mobile work, or `shaft-cli dashboard` for the local execution web UI and headless schedule runner. `shaft-cli` indexes **32 top-level commands** in `command-index.json` alongside **218 `shaft-mcp` tools** (`--json-brief` compact receipts and offline review handoff are tracked in [AutomatestHQ/shaft#8612](https://github.com/AutomatestHQ/shaft/issues/8612)).

## Command modes

| Mode | Command Pattern | Best For |
| :--- | :--- | :--- |
| Stateless in-process (`< 300 ms`) | `shaft-cli <cmd> --stateless` | `api`, `db`, `file`, `terminal`, `properties`, `visual`, `tools search`, `project init-ci` |
| One-shot MCP (`--stdio-ok`) | `shaft-cli <cmd> --stdio-ok` | `doctor env\|analyze`, `healer propose`, `guide search` |
| Offline Triage | `shaft-cli triage --dir <target>` | Offline failure clustering and healed-locator summary |
| Local Dashboard | `shaft-cli dashboard [--self-test \| --list-schedules \| --run-schedule <id> \| --generate-allure]` | Loopback (`127.0.0.1:18765`) runner UI, results diff, and headless schedules |
| Persistent Session | `shaft-cli browser navigate url="<url>" --session <name> --auto-session --headed` | Multi-step Web, Mobile, and Desktop exploration |
| Tool Discovery | `shaft-cli tools --json` | Enumerating live v2 surface tools and schemas |

## Diagnostics and healing

`shaft-cli doctor env --stdio-ok --json`

```bash
shaft-cli properties validate --stateless --json
shaft-cli doctor env --stdio-ok --json
shaft-cli triage --dir target/allure-results --json
shaft-cli healer propose repositoryRoot=. healingReportPath=target/shaft-heal/report.json sourcePath=src/test/java/LoginTest.java --stdio-ok
shaft-cli dashboard --self-test --json
```

## Install CLI and skills

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.ps1 | iex; Install-ShaftMcp -Arguments @('--install-shaft-skills')"
```

```bash
curl -fsSL https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --install-shaft-skills
```

## Related

- [MCP tools v2 reference](/shaft/reference/mcp-tools)
- [MCP and CLI agent playbooks](/shaft/agents/mcp-and-cli-playbooks)
- [Troubleshooting](/shaft/troubleshooting/)
