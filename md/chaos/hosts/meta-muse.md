# Meta Muse and Muse Code host guide

Run ChaosEngine, shaft-skills, and shaft-mcp in Muse Code v1.4.28 via .muse/hooks.json, muse mcp add, and muse acp stdio, and connect Meta Muse cloud VMs safely over Streamable HTTP MCP.

Canonical HTML: https://docs.automatest.org/chaos/hosts/meta-muse
Hub Index: https://docs.automatest.org/llms.txt

# Meta Muse and Muse Code host guide

Run **Chaos Engine**, **shaft-skills**, and **shaft-mcp** inside both **Muse Code CLI (`v1.4.28`)** and consumer/workspace **Meta Muse (`muse.ai`)** while respecting each runtime's hook, MCP transport, and privacy boundary.

## Runtime comparison

| Host surface | Config artifact | Enforcement path | Recommended workload |
| :--- | :--- | :--- | :--- |
| `muse-code` (`Muse Code v1.4.28` CLI) | `.muse/hooks.json` + local MCP registration | Native `PreToolUse` via `.chaos-engine/hooks/launch.py muse-code` returning `permissionDecision: "deny"` | Local repositories, CI triage, SHAFT test authoring, full Chaos Engine hook gates |
| `muse-cloud` (`muse.ai` Secure VM) | `.chaos-engine/manifests/muse-cloud-mcp.json` | Streamable HTTP `chaos-engine-gate` MCP endpoint (`http://127.0.0.1:8765/mcp`) | Sandboxed non-secret demos and cloud sessions where local disk hooks are unavailable |

## 1. Configure Muse Code CLI (`v1.4.28`)

Emit the Chaos Engine host adapter and register `chaos-engine-gate` plus `shaft-mcp` with `muse mcp add`:

```bash
# Emit the Muse Code hook adapter (.muse/hooks.json)
python3 .chaos-engine/tool.py host-adapters --emit muse-code

# Register local stdio MCP servers in Muse Code
muse mcp add chaos-engine-gate -- python3 .chaos-engine/tool.py mcp-gate-serve
muse mcp add shaft-mcp -- java "@${XDG_DATA_HOME:-$HOME/.local/share}/shafthq/shaft-mcp/versions/<version>/shaft-mcp.args"

# Optional: launch Muse Code over ACP stdio when bridged by an orchestrator
muse acp --stdio
```

Install the `shaft-mcp` versioned Java argfile first using the installer documented in [Connect shaft-mcp](/shaft/agentic/mcp).

Verify that `.muse/hooks.json` matches the emitted `hookless_adapters.py` contract routing `PreToolUse` through `.chaos-engine/hooks/launch.py muse-code`:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "command": "python3 .chaos-engine/hooks/launch.py muse-code",
        "permissionDecision": "deny"
      }
    ]
  }
}
```

:::info
If a wrapper launches Muse Code in restricted mode with `-c hooks={}`, Chaos Engine's `.openbot/bin/chaos-acp-shim` detects the override in trusted workspaces and restores `.muse/hooks.json` enforcement automatically.
:::

## 2. Connect Meta Muse (`muse.ai`) over Streamable HTTP MCP

Consumer and hosted **Meta Muse** sessions execute inside a remote cloud VM without access to your workstation's local filesystem hooks. Emit `.chaos-engine/manifests/muse-cloud-mcp.json` (`transport: "streamable-http"`):

```bash
# Emit .chaos-engine/manifests/muse-cloud-mcp.json for muse.ai Secure VM
python3 .chaos-engine/tool.py host-adapters --emit muse-cloud
```

:::warning
**Cloud-VM privacy and SSO boundary:** Do not upload repository secrets, production `.env` files, corporate SSO cookies, or private signing keys into consumer `muse.ai` cloud VMs. Keep credentialed SHAFT test runs, private enterprise repos, and local secret-bearing work inside local `Muse Code` CLI or self-hosted runners.
:::

## 3. Attach `shaft-skills` and verify parity

Keep `shaft-skills` installed in user scope so Muse Code routes Java 25 test generation, locator self-healing, and Allure forensics through the same thin-pointer catalog without bloating the always-loaded prompt budget (`<= 9,500 B`):

```bash
python3 .chaos-engine/install.py doctor --project . --json
shaft-cli doctor env --stdio-ok --json
```

## Related

- [AI host configurations and thin pointers](/chaos/agents/host-configs)
- [Skill Forge lifecycle and chaos:// overlays](/chaos/agents/skill-forge-and-overlays)
- [Hooks and 5-stage lifecycle gates](/chaos/reference/hooks-and-lifecycle)
- [Connect shaft-mcp](/shaft/agentic/mcp)
- [SHAFT MCP tools reference](/shaft/reference/mcp-tools)
