# ChaosEngine Interactive Troubleshooting Decision Tree

Diagnostic decision tree and recovery commands for ChaosEngine install, doctor, stale Graphify indexes, Python 3.14 repair, budget alerts, and hook worker issues.

Canonical HTML: https://docs.automatest.org/chaos/troubleshooting
Hub Index: https://docs.automatest.org/llms.txt

# ChaosEngine Troubleshooting & Recovery

```mermaid
flowchart TD
  A["ChaosEngine Install or Hook Alert"] --> B{"Symptom Signature?"}
  B -->|"graphify: stale (non-git fingerprint)"| C["Run install.py repair --project . --component graphify"]
  B -->|"Python < 3.14 or hook-python missing"| D["Run install.py repair --project . (uv rootless Python 3.14)"]
  B -->|"always-loaded-budget > 9500 B"| E["Move detailed guidance into skills/<name>/references/*.md"]
  B -->|"Stale hook_daemon worker after upgrade"| F["Run install.py upgrade --project . (reaps POSIX/Win workers)"]
```

<details className="ce-plus-cross">
<summary><strong>1. <code>graphify: stale - indexed=... requested=... (non-git fingerprint)</code></strong></summary>

- **Probe:** `python3 .chaos-engine/install.py doctor --project . --json`
- **Root Cause:** Workspace files changed in a non-git directory after the initial `graphify-out` content digest was stamped.
- **Fix:** `python3 .chaos-engine/install.py repair --project . --component graphify` (or `python3 .chaos-engine/tool.py stores refresh --if-stale`).
</details>

<details className="ce-plus-cross">
<summary><strong>2. Windows Smart App Control blocks unsigned Python binaries</strong></summary>

- **Probe:** `py -3.14 --version` or inspect `.chaos-engine-state/failure-report.txt`
- **Fix:** Re-run `irm https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.ps1 | iex` — ChaosEngine automatically falls back to the rootless Microsoft-signed PSF NuGet Python `3.14` distribution in user space.
</details>

## Run diagnostics

```bash
python3 .chaos-engine/install.py doctor --project . --json
python3 .chaos-engine/tool.py stores status
```

## Related

- [Installer CLI reference](/chaos/reference/installer-cli)
- [Upgrade, repair, and uninstall](/chaos/install/upgrade-repair-uninstall)
- [Single-page AI agent contract](/chaos/agents/)
