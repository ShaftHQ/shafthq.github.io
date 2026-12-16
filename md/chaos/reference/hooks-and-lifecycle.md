# Hooks and 5-stage lifecycle gates

Reference for ChaosEngine mechanical hooks across SessionStart, PreToolUse, PostToolUse, Stop, and SubagentStop.

Canonical HTML: https://docs.automatest.org/chaos/reference/hooks-and-lifecycle
Hub Index: https://docs.automatest.org/llms.txt

# Hooks and 5-stage lifecycle gates

ChaosEngine enforces deterministic engineering invariants via local Python hook scripts wired into each supported host's lifecycle events.

![ChaosEngine 5-layer mechanical hook pipeline](/img/walkthroughs/chaos-5-layer-hook-pipeline-animated.svg)

## Lifecycle hook stages

| Hook Script | Lifecycle Event | Responsibility |
| :--- | :--- | :--- |
| `entry_gate.py` | `SessionStart` | Emits thin pointer contract, session nonce, and active pillars |
| `retrieve_justification.py` | `PreToolUse` | Requires bounded `tool.py retrieve` before broad grep/read |
| `guard.py` | `PreToolUse` | Blocks destructive `rm -rf`, `git reset --hard`, shared stash mutation, and secret leaks |
| `reflection.py` | `PostToolUse` | Detects repeated failure fingerprints and forces diagnostic pivots |
| `continuation_gate.py` | `Stop` | Blocks premature completion when open plan steps or red checks remain |
| `delegation_gate.py` | `SubagentStop` | Enforces fresh-context adversarial review before PR readiness |

## Inspect a hook decision

```bash
python3 .chaos-engine/install.py explain SessionStart --project . --host claude --json
```

## Related

- [Installer CLI reference](/chaos/reference/installer-cli)
- [Configuration and environment](/chaos/reference/configuration-and-env)
- [Troubleshooting](/chaos/troubleshooting/)
