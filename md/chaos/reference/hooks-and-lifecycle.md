# Hooks and 5-stage lifecycle gates

Reference for ChaosEngine mechanical hooks across SessionStart, PreToolUse, PostToolUse, Stop, SubagentStop, and chaos-gate-mcp CE-EPOCH nonces for hookless hosts.

Canonical HTML: https://docs.automatest.org/chaos/reference/hooks-and-lifecycle
Hub Index: https://docs.automatest.org/llms.txt

# Hooks and 5-stage lifecycle gates

Chaos Engine enforces deterministic engineering invariants via local Python hook scripts wired into each supported host's lifecycle events, and via `chaos-gate-mcp` for hookless or compaction-prone hosts.

<img
  src="/img/chaos/lifecycle-and-skills-loop.svg"
  width="960"
  height="300"
  alt="Chaos Engine lifecycle hooks and skills loop connecting agent events, hook guards, on-demand skills and roles, and local context stores back to Stop verification."
  decoding="async"
  style={{ maxWidth: '100%', height: 'auto' }}
/>

![Chaos Engine 5-layer mechanical hook pipeline](/img/walkthroughs/chaos-5-layer-hook-pipeline-animated.svg)

## Lifecycle hook stages

| Hook Script | Lifecycle Event | Responsibility |
| :--- | :--- | :--- |
| `entry_gate.py` | `SessionStart` | Emits thin pointer contract, session nonce, and active pillars |
| `retrieve_justification.py` | `PreToolUse` | Requires bounded `tool.py retrieve` before broad grep/read |
| `guard.py` | `PreToolUse` | Blocks destructive `rm -rf`, `git reset --hard`, shared stash mutation, and secret leaks |
| `fast_path.py` | `PreToolUse` | Fast-path bypass for read-only/low-risk calls under tight latency budgets |
| `read_dedupe.py` | `PreToolUse` | Emit a non-blocking hint on the third overlapping read of one path with no write between |
| `reflection.py` | `PostToolUse` | Detects repeated failure fingerprints and forces diagnostic pivots |
| `test_run_recorder.py` | `PostToolUse` | Record test command outcomes for downstream pre-done verification |
| `continuation_gate.py` | `Stop` | Blocks premature completion when open plan steps or red checks remain |
| `delegation_gate.py` | `SubagentStop` | Enforces fresh-context adversarial review before PR readiness |

## `chaos-gate-mcp` and `CE-EPOCH-<8hex>` compaction-canary nonces

For hosts without native lifecycle hooks (or hosts where `SessionStart` stdout is passive), Chaos Engine exposes `chaos-gate-mcp` via `tool.py mcp-gate-serve`.

### Server surface and transport

- **Frozen `~1.2 KB` 3-tool schema**: Exposes exactly three tools — `chaos_bootstrap`, `chaos_status`, and `chaos_exec` — keeping MCP tool overhead constant and compact.
- **Transports**: Serves JSON-RPC 2.0 over `stdio` (newline-delimited or `Content-Length` framed) and loopback `127.0.0.1` HTTP (including Streamable HTTP for cloud VM adapters such as `muse-cloud-mcp.json`).

```bash
# Start chaos-gate-mcp over stdio or loopback HTTP
python3 .chaos-engine/tool.py mcp-gate-serve
```

### Turn-1 fail-closed bootstrap and compaction recovery

| Signal / State | Trigger | Behavior |
| :--- | :--- | :--- |
| `SESSION_UNINITIALIZED` | Turn 1 before `chaos_bootstrap` | Fail-closed response returning the entry capsule plus a freshly minted `CE-EPOCH-<8hex>` canary nonce |
| Steady state | Valid `CE-EPOCH-<8hex>` receipt active | `+0 B` prompt-cache delta; subsequent turns avoid re-injecting the bootstrap capsule |
| `NONCE_EVICTED_BY_COMPACTION` | Middle-transcript compaction drops Turn 1's nonce | Returns a `<= 400`-char re-anchor capsule with a rotated `CE-EPOCH-<8hex>` epoch nonce |
| `--lenient-watermark` | Local-model fallback with looser context accounting | Relaxes strict watermark eviction detection when running smaller local models |

### Scoped fallback session IDs and `tool.py` receipt checks

- **Scoped session derivation**: `derive_fallback_session_id()` activates only when the host is in `HOOKLESS_HOSTS` or `CHAOS_ENGINE_REQUIRE_TOOL_ENTRY=1` is set. The 8 core hooked CLIs continue using native host session IDs with zero regressions and `+0 B` L1 delta (`always-loaded-budget.json` = `7,086 B`).
- **Receipt enforcement**: `tool.py` calls `require_entry_receipt()` (`exit 2` when uninitialized) and supports `entry --ack-nonce` so hookless runtimes can acknowledge the minted `CE-EPOCH-<8hex>` token before invoking gated commands.

```bash
python3 .chaos-engine/tool.py entry --ack-nonce <CE-EPOCH-8hex>
```

## Hookless and hybrid enforcement summary

Host-specific wiring for each non-standard lifecycle is documented in [AI host configurations and thin pointers](/chaos/agents/host-configs):

- **OpenBot (`openbot`)**: Nightly Labs `v0.86.0` uses bounded `1.5s` `sync_openbot_sqlite_mcp()` into `~/.config/OpenBot` (`projection_mcp_servers`) plus `.openbot/bin/chaos-acp-shim` for `opencode/compaction` `completed` re-anchors and `.muse/hooks.json` restoration under `-c hooks={}`. CopilotKit `v1.2.22` enforces fail-closed `chaos-entry-gate.cedar` and `evict_aged()`-exempt `bootstrap-skill.json`.
- **Aider (`aider`)**: Pins `read` entries in `abs_read_only_fnames` outside `ChatSummary` compaction, sets `git-commit-verify: true`, and runs `python3 .chaos-engine/tool.py verify-turn --host aider` via `lint-cmd`.
- **Grok Bot (`grok-bot`) & Grok Build `1.0.77`**: Grok Bot verifies Enterprise Inference Hooks with stdlib HMAC-SHA256 `whsec_` (`.grok-bot/inference-hook-verifier.py`), enforcing `Validate Tool Calls`, fail-closed `Block the Request`, and summary-frame compaction detection. Grok Build `1.0.77` performs active `PreToolUse` capsule injection and crash-safe `exit 2` JSON deny (since `SessionStart` and `UserPromptSubmit` stdout are passive) with `[compat.{claude,cursor}] = false`.
- **Meta Muse (`muse-cloud` / `muse-code`)**: `muse.ai` Secure VM connects via Streamable HTTP `muse-cloud-mcp.json`; `Muse Code v1.4.28` enforces `.muse/hooks.json` `PreToolUse` `permissionDecision: "deny"`.

## Inspect a hook decision

```bash
python3 .chaos-engine/install.py explain SessionStart --project . --host claude --json
```

## Related

- [AI host configurations and thin pointers](/chaos/agents/host-configs)
- [Prompt, hook, and tool surface reference](/chaos/reference/prompt-and-tool-surface)
- [Installer CLI reference](/chaos/reference/installer-cli)
- [Configuration and environment](/chaos/reference/configuration-and-env)
- [Troubleshooting](/chaos/troubleshooting/)
