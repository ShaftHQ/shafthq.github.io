# shaft-mcp v2 tools reference

Unified 6-surface MCP tool catalog for shaft-mcp v2 including web, mobile, API, database, capture, doctor, and heal tools.

Canonical HTML: https://docs.automatest.org/shaft/reference/mcp-tools
Hub Index: https://docs.automatest.org/llms.txt

# `shaft-mcp` v2 tools reference

`shaft-mcp` v2 exposes **218 unified 6-surface MCP tools** (`214` domain tools across **22** domain services plus **1** `GatewayMcpService` exposing `4` lazy gateway tools = **23** services total) paired with **32 `shaft-cli` commands** over Model Context Protocol (`executionMode: "headed" | "headless"`). Legacy pre-v2 tool names (`playwright_*` and `natural_act`) are removed.

## Advertisement tiers (`SHAFT_MCP_TOOLSETS`)

| Mode | Selector | Advertised Count | Notes |
| :--- | :--- | :--- | :--- |
| Default lazy gateway | `SHAFT_MCP_TOOLSETS=gateway` (or unset) | `4` (`< 2 KB` payload) | Discover and invoke all 214 domain tools via `shaft_find_tools`, `shaft_describe_tool`, and `shaft_call_tool` |
| Domain preset | `SHAFT_MCP_TOOLSETS=web\|mobile\|api-db\|desktop\|cli-file\|triage\|authoring\|config` | Scoped subset | Exposes only selected service groups |
| Full domain catalog | `SHAFT_MCP_TOOLSETS=all` | `214` domain tools | Full direct tool bindings (planned `core12` / `SHAFT_MCP_FULL=1` / `SHAFT_MCP_READ_ONLY=1` extensions tracked in [AutomatestHQ/shaft#8612](https://github.com/AutomatestHQ/shaft/issues/8612)) |

## Core tool families

| Family | Representative Tools | Purpose |
| :--- | :--- | :--- |
| **Web & Capture** | `web_navigate`, `capture_start`, `capture_stop`, `capture_generate_replay` | Navigate, record user flows, inspect ARIA snapshots, and emit replay Java |
| **Doctor & Triage** | `doctor_analyze_failed_allure`, `doctor_analyze_trace` | Inspect failing Allure bundles and execution traces |
| **API, DB, CLI, Mobile** | Unified surface tools (`shaft-cli tools --json`) | Execute and verify non-browser test surfaces |

## Inspect live schema

```bash
shaft-cli tools --json
```

## Configure your MCP client

- Codex CLI / IDE (windows): `powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.ps1 | iex; Install-ShaftMcp -Client codex --install-shaft-skills"`
- Codex CLI / IDE (macos): `curl -fsSL https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --codex --install-shaft-skills`
- Codex CLI / IDE (linux): `curl -fsSL https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --codex --install-shaft-skills`
- Claude Code (windows): `powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.ps1 | iex; Install-ShaftMcp -Client claude --install-shaft-skills"`
- Claude Code (macos): `curl -fsSL https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --claude --install-shaft-skills`
- Claude Code (linux): `curl -fsSL https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --claude --install-shaft-skills`
- Claude Desktop (windows): `powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.ps1 | iex; Install-ShaftMcp -Client claude-desktop --install-shaft-skills"`
- Claude Desktop (macos): `curl -fsSL https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --claude-desktop --install-shaft-skills`
- GitHub Copilot CLI (windows): `powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.ps1 | iex; Install-ShaftMcp -Client copilot --install-shaft-skills"`
- GitHub Copilot CLI (macos): `curl -fsSL https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --copilot --install-shaft-skills`
- GitHub Copilot CLI (linux): `curl -fsSL https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --copilot --install-shaft-skills`
- GitHub Copilot in IntelliJ IDEA (windows): `powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.ps1 | iex; Install-ShaftMcp -Client copilot-intellij --install-shaft-skills"`
- GitHub Copilot in IntelliJ IDEA (macos): `curl -fsSL https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --copilot-intellij --install-shaft-skills`
- GitHub Copilot in IntelliJ IDEA (linux): `curl -fsSL https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --copilot-intellij --install-shaft-skills`
- Grok CLI (windows): `powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.ps1 | iex; Install-ShaftMcp -Client grok --install-shaft-skills"`
- Grok CLI (macos): `curl -fsSL https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --grok --install-shaft-skills`
- Grok CLI (linux): `curl -fsSL https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --grok --install-shaft-skills`

For manual JSON configuration details, see [MCP setup details](/shaft/agentic/mcp).

## Related

- [Connect shaft-mcp](/shaft/agentic/mcp)
- [SHAFT CLI v2 reference](/shaft/reference/cli-commands)
- [Desktop architecture, safety, and privacy](/chaos/reference/desktop-architecture-and-safety)
- [MCP and CLI agent playbooks](/shaft/agents/mcp-and-cli-playbooks)
- [Single-page AI agent contract](/shaft/agents/)
