# OpenCode V1/V2 dual-plugin, zero-port ACP, and ZDR hardening

Setup and hardening guide for OpenCode V1 and V2 dual-export ChaosEngine plugins, zero-port opencode acp stdio IDE integration with shaft-mcp, ZDR free-model policy blocking, ChaosHub Share Vault migration, and workstation firewalls.

Canonical HTML: https://docs.automatest.org/chaos/guides/opencode-v2-acp-and-hardening
Hub Index: https://docs.automatest.org/llms.txt

The `[OPC-*]` integration runs **OpenCode** across both the V1 (`@opencode-ai/plugin`) and V2 (`@opencode/plugin`) plugin generations with zero npm dependencies, zero open TCP ports over `opencode acp`, strict Zero-Data-Retention (ZDR) model gates, and ChaosHub Share Vault transcript redaction (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/opc-opencode-acp-hardening-light.svg"
    alt="OpenCode V1/V2 Dual-Plugin, Zero-Port ACP Stdio, ZDR Policy, and Share Vault (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/opc-opencode-acp-hardening-dark.svg"
    alt="OpenCode V1/V2 Dual-Plugin, Zero-Port ACP Stdio, ZDR Policy, and Share Vault (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. Zero-dependency V1/V2 plugin surface

ChaosEngine keeps `AGENTS.md` as the single thin instruction pointer and generates the OpenCode guard plugin via `opencode_plugin_source()` (`harness/runtime/hook_surfaces.py`), emitting `import { Plugin } from '@opencode/plugin'; export default Plugin.define({ id: 'chaos-engine', async setup(ctx) { ... } });` with zero `.opencode/package.json` and zero implicit `bun install` step. (In the ChaosEngine source repo, the lightweight 6-line `.opencode/plugins/chaos-engine/index.js` exporting `setup(ctx)` and `server(input)` serves strictly as a V1/V2 compatibility shim without guard hooks.)

- **Blocking hooks:** `ctx.tool.hook("execute.before")` and `ctx.shell.hook("create.before")` throw when ChaosEngine guards deny a call; `ctx.session.hook("prompt")` filters admitted text and `ctx.session.hook("compaction")` supplies the active ledger summary.
- **Load-stamp order:** Run `python3 .chaos-engine/install.py doctor --project .`, then `python3 .chaos-engine/tool.py entry --full` to refresh the 40-minute `entry-stamp` (`LOAD_STAMP_MAX_AGE`) before calling `retrieve`, `resume`, or `checkpoint`. Because `process_exit2_honored` stays `false` in OpenCode, pair hooks with `tool.py pre-done --gate` and `tool.py delete-check`.
- **Protected manifest guard:** In `AutomatestHQ/chaos-engine`, `harness/hooks/_secret_sandbox_guard.py` lists `.opencode/package.json` in `PROTECTED_WORKTREE_CONFIG_RELPATHS` (`DENY_PROTECTED_WORKTREE_CONFIG`) so agent edits cannot sneak transitive package installs into the plugin directory.

## 2. Zero-port `opencode acp` stdio integration

In `AutomatestHQ/chaos-control`, `desktop-agent/acp_worker_mux.py` drives `opencode acp` (`PROFILES["opencode"]`, dialect `"acp"`, methods `session/new`, `session/load`, `session/prompt`) strictly over subprocess pipes (`stdin`/`stdout` NDJSON) spawned inside `SandboxProfileRunner`. Zero TCP listeners open on the workstation, and every permission request resolves against the upfront `BatchLease` (`MAX_APPROVALS = 1`); out-of-lease requests park as `AWAITING_UPFRONT_SEAL`.

Configure Zed, JetBrains IDEs, or Neovim to launch `opencode acp` over stdio and wire `shaft-mcp` in `.opencode/opencode.json` over stdio so Java 25 test authoring and self-healing run with zero exposed ports:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "share": "disabled",
  "permission": {
    "external_directory": "deny",
    "read": {
      ".netrc": "deny",
      ".git-credentials": "deny",
      ".env": "deny",
      ".env.*": "deny"
    }
  },
  "mcp": {
    "shaft-mcp": {
      "type": "local",
      "command": ["shaft-mcp"]
    }
  }
}
```

:::info Upstream SHAFT tracking status
`shaft-mcp` stdio mode is shipped on `AutomatestHQ/shaft` `main`, while consolidated 10-host scaffolding (`init_agents` `.opencode/` generation) continues under tracked open epic [AutomatestHQ/shaft#8541](https://github.com/AutomatestHQ/shaft/issues/8541).
:::

## 3. Enterprise ZDR and `local-agency` free-model policy matrix

Hosted third-party consoles often mix Zero-Data-Retention endpoints with free tiers that retain prompts for model training (`may-train`) or non-ZDR batch queues. Enforcing ZDR requires separating local/BYOK direct endpoints from hosted consoles:

| Endpoint / Routing Mode | ZDR Posture | Required Guard |
| :--- | :--- | :--- |
| Local `llama.cpp` / Ollama (`127.0.0.1`) | Data never leaves workstation | Enforce `n_ctx >= 8192` and `<= 4,740 MiB` VRAM cap |
| Direct enterprise BYOK provider API | Contractual ZDR on synchronous endpoints | Never store BYOK API keys in hosted third-party consoles; keep Batch API off for regulated repos |
| Hosted free-tier models (e.g., `tidepool-alpha`) | `may-train` retention risk | Set `OPENCODE_DISABLE_FREE_MODELS=1` and enforce `GET /api/v1/finops/models/policy` (`blocked_free_may_train_models`) in `MohabMohie/chaos-hub` |

When delegating local or free-tier edits through `harness/skills/local-agency/scripts/dispatch.py`, prompts pass strictly via `stdin=subprocess.PIPE` (`proc.stdin.write`) rather than process `argv` so credentials and source excerpts never leak into `ps` listings (`#64750`).

## 4. Workstation hardening and ChaosHub Share Vault migration

:::danger Unsupported anti-patterns
Never expose `opencode serve --mdns`, `opencode web` bound to `0.0.0.0` without `OPENCODE_SERVER_PASSWORD`, public `/share` URLs (`https://opencode.ai/s/*`), or repository-defined `"formatter"` hooks in untrusted workspaces.
:::

Three layers enforce workstation hardening across the ecosystem:

- **PreToolUse config firewall (`chaos-engine/harness/hooks/_secret_sandbox_guard.py`):** `_OPENCODE_UNSAFE_RE` blocks writes or shell commands introducing `"formatter":`, `{file:~/.ssh/`, `"external_directory": "allow"`, `--allowed-hosts *`, or `--host 0.0.0.0` inside `opencode.json`, `opencode.jsonc`, or `.mcp.json`.
- **Passive viewport alert (`chaos-terminal/.../TerminalSecurityWarningDetector.java`):** Scans PTY text with zero network I/O and surfaces `WarningKind.UNAUTH_OPENCODE_LISTENER` when `opencode serve`/`web` binds `0.0.0.0`/`--mdns` or reports `OPENCODE_SERVER_PASSWORD is not set`, and `WarningKind.PUBLIC_SHARE_URL` whenever `https://opencode.ai/s/*` appears.
- **Internal Share Vault (`MohabMohie/chaos-hub`, migration `013_session_vault_watcher_tokens_and_otlp_drift.sql`):** Keep `"share": "disabled"` in OpenCode and publish internal transcripts through `POST /api/v1/sessions/shares` (table `session_shares` with `FORCE ROW LEVEL SECURITY` by `app.org_id`). ChaosHub scrubs secrets and strips XSS tags via `sanitize_markdown_xss()`, enforces `visibility IN ('tenant', 'team', 'incident_ttl')`, and supports exact turn-sequence forking via `POST /api/v1/sessions/shares/{share_id}/fork` alongside signed host policy bundles at `GET /api/v1/policies/agent-bundle?host=opencode`.

```bash
# 1. Verify ChaosEngine OpenCode plugin and host preflight hygiene
python3 .chaos-engine/install.py doctor --project .

# 2. Keep free may-train models disabled in shell profiles
export OPENCODE_DISABLE_FREE_MODELS=1

# 3. Fetch signed organization policy bundle for OpenCode from ChaosHub
curl -sS "https://chaoshub.example.internal/api/v1/policies/agent-bundle?host=opencode" \
  -H "Authorization: Bearer ${CHAOSHUB_TOKEN}"
```

## Related

- [AI host configurations and thin pointers](/chaos/agents/host-configs)
- [OpenAI Codex, Gemini CLI, sandbox carveouts, and safe CI triage](/chaos/guides/codex-gemini-cli-and-ci-triage)
- [Local 7B-32B models, Architect-Editor isolation, and signed sub-recipes](/chaos/guides/local-models-and-subrecipes)
- [ChaosTerminal VT fidelity and escape security model](/chaos/guides/chaosterminal-vt-and-escape-security)
