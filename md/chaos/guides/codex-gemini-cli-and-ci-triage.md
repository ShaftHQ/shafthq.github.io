# OpenAI Codex, Gemini CLI, sandbox carveouts, and safe CI triage

First-party setup for OpenAI Codex (.agents/, AGENTS.md 32 KiB cap) and Google Gemini CLI (GEMINI.md, hyphen-only shaft-mcp), cross-OS sandbox carveouts, core.fsmonitor=false git safety, and CVE-2026-85259 hardened GitHub Actions AI triage.

Canonical HTML: https://docs.automatest.org/chaos/guides/codex-gemini-cli-and-ci-triage
Hub Index: https://docs.automatest.org/llms.txt

The `[CGC-*]` host and CI architecture configures **OpenAI Codex** and **Google Gemini CLI** as first-party Automatest clients with deterministic preflight checks (`host_preflight.py`), cross-OS kernel sandbox carveouts, hook-safe `git` invocation (`git_safe.py`), and static `CVE-2026-85259` GitHub Actions workflow auditing in **ChaosHub** (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/cgc-codex-gemini-sandbox-ci-light.svg"
    alt="Codex and Gemini CLI Host Setup, Cross-OS Sandbox Carveouts, and CVE-2026-85259 CI Triage (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/cgc-codex-gemini-sandbox-ci-dark.svg"
    alt="Codex and Gemini CLI Host Setup, Cross-OS Sandbox Carveouts, and CVE-2026-85259 CI Triage (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. First-party OpenAI Codex and Google Gemini CLI setup

Both hosts share `AGENTS.md` as the thin router entry point while enforcing host-specific layout and transport contracts:

| Host Surface | Entry & Discovery Files | Stdio / ACP Profile (`acp_worker_mux.py`) | Preflight Guard (`host_preflight.doctor_issues`) |
| :--- | :--- | :--- | :--- |
| **OpenAI Codex** (`codex`) | `AGENTS.md`, `.agents/skills/chaos-engine/SKILL.md`, `.codex/hooks.json`, `.agents/plugins/marketplace.json` | `PROFILES["codex"]`: `codex app-server` (`thread/start`, `thread/resume`, `turn/start`) | Flags empty `AGENTS.override.md` shadowing `AGENTS.md`, enforces cumulative `DOC_CAP = 32768` B (`32 KiB`), validates local/git marketplace sources |
| **Google Gemini CLI** (`gemini`) | `./GEMINI.md` (`@AGENTS.md` import), `gemini-extension.json`, `.gemini/settings.json` (`telemetry.logPrompts: false`) | `PROFILES["gemini"]`: `gemini --acp` (`session/new`, `session/load`, `session/prompt`), mapped exit codes `41/42/44/52/53` | Rejects underscores in `.mcp.json` server names (hyphen-only `shaft-mcp` prevents `mcp_<server>_<tool>` split ambiguity) |

Key operator gotchas verified by live runtime checks:

- **Codex `/hooks` trust requirement:** Generating `.codex/hooks.json` configures hooks without activating them until the operator reviews and trusts that exact definition in `/hooks`. Any edit to `.codex/hooks.json` requires re-trusting; keep `plugins/chaos-engine/hooks/hooks.json` empty so Codex desktop never runs duplicate hooks.
- **Codex exit-2 stderr requirement:** Codex CLI honors hook `exit 2` only when `stderr` carries a non-empty plain-text reason; ChaosEngine emits both the plain-text stderr reason and stdout deny JSON.
- **Gemini CLI exit-code classification:** `chaos-control/desktop-agent/acp_worker_mux.py` maps non-zero Gemini exits via `GEMINI_EXIT_CODES`: `41` (`GEMINI_AUTH_FAILED`), `42` (`GEMINI_INPUT_ERROR`), `44` (`GEMINI_SANDBOX_ERROR`), `52` (`GEMINI_CONFIG_ERROR`), and `53` (`GEMINI_TURN_LIMIT_EXCEEDED`).
- **`.env` home-override defense (`CVE-2026-13745`):** `harness/hooks/_secret_sandbox_guard.py` (`_HOME_OVERRIDE_RE`) blocks `.env` writes or shell exports setting `GEMINI_CLI_HOME`, `GEMINI_HOME`, `CODEX_HOME`, `CLAUDE_CONFIG_DIR`, `OPENCODE_CONFIG_DIR`, or `CHAOS_ENGINE_HOME`.

## 2. Cross-OS sandbox carveouts and `git` execution safety

Kernel sandboxing stays mandatory across Linux, macOS, and Windows without loosening repository integrity:

- **Linux (`bwrap` + `seccomp-bpf` on Ubuntu 24.04+):** See [Daemonless Linux namespace and seccomp-BPF sandboxing](/chaos/guides/daemonless-kernel-process-sandboxing) for the Ubuntu 24.04 AppArmor `userns` profile, leaf `os.lstat` symlink masks, and `--unshare-net` fail-closed egress proxy.
- **macOS (Seatbelt read-only carveouts):** Mount the active worktree writable while keeping `.git/`, `.git/hooks/`, `.agents/`, `.codex/`, and `.gemini/` read-only inside the Seatbelt profile so an agent cannot rewrite hook definitions or Git config inside its own writable checkout.
- **Windows (Job Objects + `pwsh`):** Run isolated subprocesses under Windows Job Objects and PowerShell 7 (`pwsh`) with restricted environment scrubbing (`STRIPPED_EXEC_ENV_KEYS`). Never run `icacls /setintegritylevel Low` across working repositories, which corrupts NTFS ACLs and breaks local TLS/tooling outside the session.
- **Hookless and `fsmonitor`-free Git (`CVE-2026-19592`):** `chaos-engine/harness/runtime/git_safe.py` (`git_safe_argv`) prepends `-c core.fsmonitor=false -c core.hooksPath=/dev/null -c protocol.file.allow=never` to every `git` invocation and injects `--no-ext-diff` on `diff`, `show`, and `log`.

```python
from runtime.git_safe import git_safe_argv
from runtime.host_preflight import doctor_issues
from pathlib import Path

assert "core.fsmonitor=false" in git_safe_argv("git", "status")
issues = doctor_issues(Path("."))
print("Preflight issues:", len(issues))
```

## 3. `CVE-2026-85259` safe GitHub Actions AI-triage runbook

:::danger Never pair untrusted GitHub events with `--yolo` or `approval_policy = 'never'`
Interpolating untrusted `github.event.issue.title`, `github.event.issue.body`, or `github.event.comment.body` into a shell `run:` step—or checking out untrusted pull-request heads under `workflow_run` / `pull_request_target` with persisted credentials—enables prompt-injection RCE (`CVE-2026-85259`).
:::

In `MohabMohie/chaos-hub`, `POST /api/v1/security/audit-workflows` runs `audit_github_workflow_yaml()` (zero-PyYAML strict YAML parser) and persists findings into `workflow_ai_audit_findings` (PG16 migration `013_session_vault_watcher_tokens_and_otlp_drift.sql` with `FORCE ROW LEVEL SECURITY`):

| Rule ID | Severity | Blocked Workflow Anti-Pattern |
| :--- | :---: | :--- |
| `CVE-2026-85259-UNPINNED-ACTION` | `high` | Action refs using mutable tags (`@v4`, `docker://alpine:latest`) instead of 40-hex commit SHAs |
| `CVE-2026-85259-PERSIST-CREDS` | `high` | `actions/checkout` omitting `persist-credentials: false` |
| `CVE-2026-85259-PR-HEAD-CHECKOUT` | `critical` | Checking out an untrusted PR head ref inside `pull_request_target` or `workflow_run` |
| `CVE-2026-85259-EVENT-INTERPOLATION` | `critical` | Any `${{ github.event.* }}` interpolation anywhere inside job definitions (including `env:` and `run:` blocks) under untrusted triggers |
| `CVE-2026-85259-YOLO-INJECTION` | `critical` | Invoking Codex or Gemini CLI with `--yolo`, `--approval-mode=yolo`, or `approval_policy=never` under untrusted triggers |

Use this hardened read-only triage template (explicit least-privilege permissions, SHA-pinned actions, `persist-credentials: false`, reading `$GITHUB_EVENT_PATH` directly instead of `${{ github.event.* }}` expressions, and read-only policy mode):

```yaml
name: Safe AI Issue Triage
on:
  issues:
    types: [opened]

permissions:
  contents: read
  issues: write

jobs:
  triage:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository (read-only, no persisted token)
        uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9b6831
        with:
          persist-credentials: false

      - name: Read issue title safely from GITHUB_EVENT_PATH
        run: |
          python3 -P -c '
          import json, os, pathlib
          event = json.loads(pathlib.Path(os.environ["GITHUB_EVENT_PATH"]).read_text(encoding="utf-8"))
          title = str((event.get("issue") or {}).get("title") or "")[:512]
          pathlib.Path("/tmp/issue-title.txt").write_text(title + "\n", encoding="utf-8")
          print("Loaded sanitized title bytes:", len(title.encode("utf-8")))
          '
```

## Related

- [OpenCode V1/V2 dual-plugin, zero-port ACP, and ZDR hardening](/chaos/guides/opencode-v2-acp-and-hardening)
- [Daemonless Linux namespace and seccomp-BPF sandboxing](/chaos/guides/daemonless-kernel-process-sandboxing)
- [Per-action lease matrices, hookless shadow-git, and coding-agent firewalls](/chaos/guides/coding-agent-permissions-and-checkpoints)
- [AI host configurations and thin pointers](/chaos/agents/host-configs)
