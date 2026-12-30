# Clean-Room Undo, Swarm Isolation & Headless Governance

Wave FRG clean-room architecture across 7 Chaos repos covering off-index 0600 undo, MAX_APPROVALS=1 swarm leases, MCP plan-mode purity, SIGINT 130 checkpoints, and BYOK billing parity.

Canonical HTML: https://docs.automatest.org/chaos/agents/forge-cli-undo-swarm-and-headless-governance
Hub Index: https://docs.automatest.org/llms.txt

# Clean-Room Undo, Swarm Isolation & Headless Governance

Wave `FRG` assimilates lessons from `omkar87796-sudo/forge-cli` (`75a519eda807d1be667f69fc0ca8b9561c1bdcf3`, MIT, `0` copied lines) across seven Chaos repositories. The Tier 1 Python stdlib contract lives at `harness/skills/architect/scripts/forge_undo_swarm_and_plan_guard.py`.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/frg-undo-swarm-headless-dark.svg"
    alt="Wave FRG off-index undo, isolated swarm leases, and BYOK parity architecture (Dark theme)"
    width="840"
    height="310"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    src="/img/chaos/frg-undo-swarm-headless-light.svg"
    alt="Wave FRG off-index undo, isolated swarm leases, and BYOK parity architecture (Light theme)"
    width="840"
    height="310"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## Seven-Repository Matrix

| Repository | Scope | Hardening |
| :--- | :--- | :--- |
| `chaos-engine` | `[FRG-CE-E1]` | Off-index `0600` `BashAwareShadowUndo`, `PlanAndHeadlessGuard`, `SwarmWorktreeGuard`, and `AtomicSessionCheckpointer` (`O_NOFOLLOW`, no `git add -A` secret/binary leak). |
| `chaos-control` | `[FRG-CTL-E1]` | `ForgeBatchDiffAndSwarmLease` (`MAX_APPROVALS = 1`, no `--yes`). |
| `shaft` | `[FRG-SH-E1]` | Pure-JDK 17 headless `--yes` bounds and BiDi `/swarm` port/profile gate. |
| `chaos-terminal` | `[FRG-CT-E1]` | Secret-scrubbed `<= 48 KiB` mTLS 1.3 diff/undo/swarm drawer and `SIGINT` (`130`). |
| `chaos-cut` | `[FRG-CUT-E1]` | Media-safe off-index undo and `0 B` read-only asset `/swarm` render planner. |
| Chaos Hub control plane | `[FRG-CH-E1]` | Pure-stdlib BYOK normalizer (`ollama :18080`, `openrouter`, `openai`, `anthropic`, `deepseek`) and AG-UI 1.0 projector. |
| `shafthq.github.io` | `[FRG-DOC-E1]` | Zero-CLS Caliber v2.0 dual-theme guide and SVGs. |

## Core Contract Surfaces (`chaos-engine`)

```text
harness/skills/architect/scripts/forge_undo_swarm_and_plan_guard.py
  Constants: MAX_BLOB_BYTES = 8 * 1024 * 1024, SECRET_NAME_GLOBS, SKIP_DIRS, CACHE_DIRS
  Helpers:   atomic_write_0600(target, data), redact_secrets(text)
  Classes:   BashAwareShadowUndo.snapshot() / .rollback()
             PlanAndHeadlessGuard.classify_command() / .check_tool_call()
             SwarmWorktreeGuard.validate_launch() / .detect_collisions() / .safe_cleanup_plan()
             AtomicSessionCheckpointer.path_for() / .write() / .load() / .install_sigint_handler()
```

## Core Invariants

1. **Off-Index `0600` Undo**: Snapshots stay outside `.git/objects`, skip `SECRET_NAME_GLOBS` and `SKIP_DIRS`, enforce `O_NOFOLLOW` and `MAX_BLOB_BYTES` (`8 MiB`), and unlink post-snapshot untracked files on rollback.
2. **Single-Approval Lease & Bounded Headless Policy**: `chaos-control` enforces `ForgeBatchDiffAndSwarmLease` (`MAX_APPROVALS = 1`); in `chaos-engine`, `HeadlessPolicy`, `PolicyDecision`, and `RunBudgetState` enforce `allowed_globs`, `max_files_touched`, and path-escape blocking instead of unbounded `--yes` runs.
3. **MCP `plan`-Mode Purity**: `mcp__*` calls fail closed in read-only `plan` mode alongside mechanical shell/git classifiers (`_MUTATING_BINS`, `_GIT_MUTATING_SUBS`, `_DESTRUCTIVE_GIT_RX`).
4. **Isolated `/swarm` Worktrees**: `SwarmTask(task_id, branch, owned_globs)` and `SwarmWorktreeGuard.validate_launch()` enforce primary-worktree launch (`must_launch_from_primary_worktree`), concurrency caps, `500 MiB` / `10,000`-inode floors, and reject `duplicate_task_id`, `branch_collision`, and `overlapping_glob`; `detect_collisions()` checks line-range hunk and untracked conflicts, and `safe_cleanup_plan()` preserves dirty or unmerged worktrees.
5. **`SIGINT` (`exit 130`) Checkpoints**: `AtomicSessionCheckpointer.install_sigint_handler()` sets `cancel_requested = True` and invokes an optional `on_cancel()` callback so callers flush a redacted `0600` fsynced envelope (`frg-ce-e1.session-checkpoint.v1` with `CE-EPOCH-*` nonce) before exiting `130`.
6. **BYOK Parity**: Preserves `tool_use`/`tool_result` pairs, attaches `cache_control: ephemeral`, merges `message_start` + `message_delta` tokens, binds `DEEPSEEK_API_KEY` strictly per backend, and enforces loopback-only HTTP for `ollama` (`127.0.0.1:18080`).

## Related

- [Coding agent permissions and checkpoints](/chaos/guides/coding-agent-permissions-and-checkpoints)
- [CVE Watchtower and SSVC v2.1](/chaos/agents/cve-threat-intel-and-estate-watchtower)
- [Stateless review and PoC security](/chaos/agents/stateless-review-poc-security-and-reach)
