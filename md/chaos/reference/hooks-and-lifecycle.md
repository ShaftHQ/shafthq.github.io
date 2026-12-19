# Hooks and 5-stage lifecycle gates

Reference for ChaosEngine mechanical hooks across SessionStart, PreToolUse, PostToolUse, Stop, and SubagentStop.

Canonical HTML: https://docs.automatest.org/chaos/reference/hooks-and-lifecycle
Hub Index: https://docs.automatest.org/llms.txt

# Hooks and 5-stage lifecycle gates

ChaosEngine enforces deterministic engineering invariants via local Python hook scripts wired into each supported host's lifecycle events.

<img
  src="/img/chaos/lifecycle-and-skills-loop.svg"
  width="960"
  height="300"
  alt="ChaosEngine lifecycle hooks and skills loop connecting agent events, hook guards, on-demand skills and roles, and local context stores back to Stop verification."
  decoding="async"
  style={{ maxWidth: '100%', height: 'auto' }}
/>

![ChaosEngine 5-layer mechanical hook pipeline](/img/walkthroughs/chaos-5-layer-hook-pipeline-animated.svg)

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

## Inspect a hook decision

```bash
python3 .chaos-engine/install.py explain SessionStart --project . --host claude --json
```

## Related

- [Prompt, hook, and tool surface reference](/chaos/reference/prompt-and-tool-surface)
- [Installer CLI reference](/chaos/reference/installer-cli)
- [Configuration and environment](/chaos/reference/configuration-and-env)
- [Troubleshooting](/chaos/troubleshooting/)
