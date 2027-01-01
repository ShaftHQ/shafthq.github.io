# AI host configurations and thin pointers

Understand how ChaosEngine keeps CLAUDE.md, AGENTS.md, GEMINI.md, IDE rules, and 12-host hookless adapters within the 9,500-byte always-loaded budget.

Canonical HTML: https://docs.automatest.org/chaos/agents/host-configs
Hub Index: https://docs.automatest.org/llms.txt

# AI host configurations and thin pointers

Chaos Engine keeps host instruction files small so every agent retains maximum context window for source code and test evidence.

## Thin pointer architecture

Each generated host entry file (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, `.cursor/rules/`, `.grok/rules/`, `opencode.json`) points to the shared Chaos Engine skill router instead of copying rules inline.

```bash
python3 .chaos-engine/install.py instructions --project .
```

## Budget enforcement

The `budget_gate` check enforces `always-loaded-budget <= 9,500` bytes. The current L1 baseline (`always-loaded-budget.json`) is `7,083 B`, and adding the hookless enforcement adapters below preserves a `+0 B` L1 budget delta with zero regressions for the 8 core hooked CLIs. Store large domain docs in `skills/<name>/references/*.md` and load them on demand.

## 12-host universal adapter matrix (8 core hooked CLIs + 4 hookless/hybrid adapters = 12 supported hosts)

Emit host-specific enforcement adapters on demand with `tool.py host-adapters`:

```bash
# Emit a single adapter or all hookless adapters
python3 .chaos-engine/tool.py host-adapters --emit <host|all-hookless>
```

| Host / Surface | Adapter / Config File | Enforcement Mechanism | Category |
| :--- | :--- | :--- | :--- |
| Core 8 hooked CLIs | Native hook settings + thin pointers | Direct `SessionStart` / `PreToolUse` / `PostToolUse` / `Stop` / `SubagentStop` (`+0 B` L1 delta) | Native hooks |
| `crush` (`Crush`) | `.crush.json` + `CRUSH.md` | 13 native lifecycle hook events + thin pointer | Promoted native hooks |
| `goose` (`AAIF Goose`) | Open Plugins `hooks.json` + `.goosehints` | Native Open Plugins hook lifecycle + thin pointer | Promoted native hooks |
| `openbot` (Nightly Labs `v0.86.0`) | `~/.config/OpenBot` SQLite + `.openbot/chaos-engine.json` + `.openbot/bin/chaos-acp-shim` | `sync_openbot_sqlite_mcp()` + `chaos-gate-mcp` + ACP compaction re-anchor | Hookless / MCP gate |
| `openbot` (CopilotKit `v1.2.22`) | `chaos-entry-gate.cedar` + `bootstrap-skill.json` | Fail-closed Cedar policy + eviction-exempt bootstrap skill | Hookless / Policy gate |
| `aider` (`Aider`) | `.aider.conf.yml` | `abs_read_only_fnames` pinning + `git-commit-verify: true` + per-edit `verify-turn --host aider` | Hookless / Config gate |
| `grok-bot` (`Grok Bot`) | `.grok-bot/mcp-server.json` + `.grok-bot/inference-hook-verifier.py` | Cloud-computer `stdio`/HTTP `chaos-gate-mcp` + HMAC-SHA256 `whsec_` Enterprise Inference Hook | Hookless / MCP + webhook |
| `grok` (`Grok Build 1.0.77`) | Native hook config + `[compat.{claude,cursor}] = false` | Active `PreToolUse` capsule injection + crash-safe `exit 2` JSON deny | Native hooks (active PreToolUse) |
| `muse-cloud` (`muse.ai`) | `muse-cloud-mcp.json` | Secure VM Streamable HTTP MCP (`chaos-gate-mcp`) | Cloud MCP gate |
| `muse-code` (`Muse Code v1.4.28`) | `.muse/hooks.json` | `PreToolUse` `permissionDecision: "deny"` | Native hooks (guarded) |
| `junie` (`Junie`) | `.junie/` | Thin-pointer IDE adapter | IDE / hookless adapter |
| `windsurf` (`Windsurf`) | `trigger: always_on` rule + `pre_write_code` blocker | Always-on pointer + pre-write gate | IDE / hookless adapter |
| `zed` (`Zed`) | `.rules` + `context_servers` | Chains `@AGENTS.md` + MCP context server config | IDE / hookless adapter |
| `cline` (`Cline`) | `.clinerules` | Thin-pointer IDE adapter | IDE / hookless adapter |
| `roo` (`Roo Code`) | `.roo/rules/` | Thin-pointer IDE adapter | IDE / hookless adapter |

## OpenBot (`openbot`): Nightly Labs `v0.86.0` vs. CopilotKit `v1.2.22`

Two distinct products share the **OpenBot** name. Chaos Engine ships separate, unambiguous adapters for each:

| Variant | Target Surface | Adapter Artifacts | Key Mechanism |
| :--- | :--- | :--- | :--- |
| Nightly Labs OpenBot `v0.86.0` | Desktop/local agent host managing Claude, `grok`, `opencode`, and `muse` | `~/.config/OpenBot` SQLite (`projection_mcp_servers`), `.openbot/chaos-engine.json`, `0755` `.openbot/bin/chaos-acp-shim` | Bypasses Claude `strictMcpConfig: true` and relays MCP through `acpMcpServers()` / `LocalMcpBridge` |
| CopilotKit OpenBot `v1.2.22` | Policy-gated agent runtime (`--export-copilotkit-openbot`) | `chaos-entry-gate.cedar`, `bootstrap-skill.json` | Fail-closed Cedar authorization policy + `evict_aged()`-exempt bootstrap skill |

### Nightly Labs OpenBot `v0.86.0`

- **Bounded SQLite MCP sync (`1.5s`)**: `sync_openbot_sqlite_mcp()` upserts `chaos-engine-gate` into OpenBot's `~/.config/OpenBot` SQLite `projection_mcp_servers` table with a bounded `1.5s` timeout. This bypasses Claude `strictMcpConfig: true` (which ignores repository `.mcp.json`) and automatically relays `chaos-gate-mcp` via `acpMcpServers()` / `LocalMcpBridge` into `grok`, `opencode`, and `muse`.
- **ACP shim & restricted-mode recovery**: `.openbot/chaos-engine.json` pairs with an executable (`0755`) `.openbot/bin/chaos-acp-shim` that:
  - Detects `CLAUDE_CODE_ENTRYPOINT=openbot`.
  - Handles ACP `opencode/compaction` `completed` events by emitting a re-anchor capsule and rotated `CE-EPOCH-<8hex>` nonce.
  - Restores trusted-workspace `.muse/hooks.json` when restricted mode passes `-c hooks={}`.

### CopilotKit OpenBot (`--export-copilotkit-openbot`, `harness/runtime/cob_openbot.py`)

Export the policy and tenant bundle with `--export-copilotkit-openbot` (`cob_openbot.export_tenant`):

- **`skills.yaml`**: Declares `pure_narrowing: true` so per-skill `skill_tools` can only narrow an active catalog (`narrow_tools` intersects allowed tools when `len(catalog) > 12`, emitting `mcp.tools_narrowed`; never expands tool privilege).
- **`agents.yaml`**: Binds `protocol: "1.0"` over `agui_stream` without proprietary `CopilotKit Intelligence` and explicitly lists `reject: [channels.allowed_groups]`.
- **`chaos-entry-gate.cedar`**: Fail-closed Cedar policy blocking mutating tool execution until `context.chaos_session_acked` is true.
- **`bootstrap-skill.json`**: Entry skill record (`pinned: true`, `tool.py entry --full`) marked exempt from `evict_aged()` (`AGED_TOOL_TOKENS = 150000`) so long sessions retain the Chaos Engine entry contract.
- **Unattended & handoff caps**: `cob_openbot.py` enforces `HANDOFF_MAX_DEPTH = 3`, `HANDOFF_MAX_PER_RUN = 8`, `UNATTENDED_STEP_CAP = 100`, `RUNS_PER_HOUR = 30`, `RUNS_PER_DAY = 720`, and emits degraded-startup `chaos.parts-not-loaded` events via `parts_not_loaded()`.

## Aider (`aider`)

The host-exclusive `.aider.conf.yml` adapter pins Chaos Engine into Aider's read-only prompt-cached context and closes Aider's default commit and lint gaps:

- **Compaction-immune read-only pinning**: `read: [.chaos-engine/references/bot-entry.md, .chaos-engine/skills/chaos-engine/SKILL.md]` pins both entry files into Aider's `abs_read_only_fnames` so they remain prompt-cached outside `ChatSummary` compaction. A directory-entry rejection guard prevents accidental directory paths from breaking the load.
- **Pre-commit enforcement**: `git-commit-verify: true` closes Aider's default `--no-verify` pre-commit bypass so repository hooks always run.
- **Per-edit turn verification**: `auto-lint: true` paired with `lint-cmd: "python3 .chaos-engine/tool.py verify-turn --host aider"` verifies every edited turn deterministically.

## Grok Bot (`grok-bot`) and Grok Build `1.0.77`

- **Grok Bot (`grok-bot`)**:
  - **`.grok-bot/mcp-server.json`**: Host-exclusive config registering cloud-computer `stdio` and loopback HTTP `chaos-gate-mcp`, with zero reliance on MCP `prompts/*` (which Grok Bot ignores).
  - **`.grok-bot/inference-hook-verifier.py`**: Python stdlib HMAC-SHA256 `whsec_` Enterprise Inference Hook verifier enforcing `Validate Tool Calls`, fail-closed `Block the Request`, and summary-frame compaction detection.
  - **Turn-1 bootstrap**: `ce-bot-router` invokes `chaos_bootstrap` on Turn 1 to mint the session's `CE-EPOCH-<8hex>` canary nonce before workspace mutations.
- **Grok Build `1.0.77`**:
  - Because `SessionStart` and `UserPromptSubmit` stdout are passive in Grok Build `1.0.77`, Chaos Engine uses active `PreToolUse` capsule injection and crash-safe `exit 2` JSON deny responses.
  - Sets `[compat.{claude,cursor}] = false` so Grok Build does not silently inherit conflicting foreign hook definitions.

## Meta Muse: `muse.ai` (`muse-cloud`) vs. `Muse Code v1.4.28` (`muse-code`)

| Variant | Runtime Surface | Config Artifact | Enforcement Mechanism |
| :--- | :--- | :--- | :--- |
| `muse-cloud` | `muse.ai` Secure VM | `muse-cloud-mcp.json` | Streamable HTTP MCP endpoint backed by `chaos-gate-mcp` |
| `muse-code` | `Muse Code v1.4.28` CLI | `.muse/hooks.json` | `PreToolUse` hook returning `permissionDecision: "deny"` (restored by `chaos-acp-shim` if restricted mode passes `-c hooks={}`) |

## Related

- [OpenCode V1/V2 dual-plugin, zero-port ACP, and ZDR hardening](/chaos/guides/opencode-v2-acp-and-hardening)
- [OpenAI Codex, Gemini CLI, sandbox carveouts, and safe CI triage](/chaos/guides/codex-gemini-cli-and-ci-triage)
- [Single-page AI agent contract](/chaos/agents/)
- [Hooks and 5-stage lifecycle gates](/chaos/reference/hooks-and-lifecycle)
- [Skill authoring and sync](/chaos/agents/skill-authoring-and-sync)
- [Configuration and environment](/chaos/reference/configuration-and-env)
