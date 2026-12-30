# SHAFT agent skills and session caching

Install SHAFT coding-agent skills and configure mobileSessionCacheFolderPath and ariaSnapshotFolderPath for fast agentic runs.

Canonical HTML: https://docs.automatest.org/shaft/agents/skills-and-caching
Hub Index: https://docs.automatest.org/llms.txt

# SHAFT agent skills and session caching

Install SHAFT Engine's focused coding-agent skills and keep session caches deterministic across local and CI runs.

## Install SHAFT skills

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.ps1 | iex; Install-ShaftMcp -Arguments @('--install-shaft-skills')"
```

```bash
curl -fsSL https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --install-shaft-skills
```

## Key caching properties

| Property | Purpose | Default |
| :--- | :--- | :--- |
| `ariaSnapshotFolderPath` | Directory for captured ARIA snapshots | Configured in `custom.properties` |
| `mobileSessionCacheFolderPath` | Cache directory for Appium session metadata | Configured in `custom.properties` |

Example `custom.properties` cache configuration:

```properties
ariaSnapshotFolderPath=target/aria-snapshots
mobileSessionCacheFolderPath=target/mobile-session-cache
```

Inspect or customize both values in the [interactive properties generator](/shaft/reference/properties/).

## Related

- [Single-page AI agent contract](/shaft/agents/)
- [MCP and CLI agent playbooks](/shaft/agents/mcp-and-cli-playbooks)
- [Chaos Engine SDET guide](/chaos/guides/testers-and-sdet)
