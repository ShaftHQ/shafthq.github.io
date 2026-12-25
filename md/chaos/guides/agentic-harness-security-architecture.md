# Agentic IDE harness security: zero-shell argv, CSWSH gates, and role sandboxes

Defensive architecture reference covering shell=False argv execution, broker realpath and fileRegex IDE-sink firewalls, loopback CSWSH Origin/Host/secret gates, exact-match atomic patching, and CI cache isolation.

Canonical HTML: https://docs.automatest.org/chaos/guides/agentic-harness-security-architecture
Hub Index: https://docs.automatest.org/llms.txt

The `[CRC-*]` security architecture hardens agentic IDE and CLI harnesses against the five highest-impact vulnerability classes observed across public coding-agent advisories: shell-parser auto-approve bypasses, workspace config RCE sinks, loopback WebSocket hijacking (CSWSH), fuzzy patch drift, and CI Actions cache poisoning (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/crc-harness-security-architecture-light.svg"
    alt="Agentic IDE Harness Security Architecture: Zero-Shell argv, CSWSH Gate and Role Sandbox (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/crc-harness-security-architecture-dark.svg"
    alt="Agentic IDE Harness Security Architecture: Zero-Shell argv, CSWSH Gate and Role Sandbox (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. Zero-shell `argv` execution vs. CWE-436 parser bypasses

Trying to secure a `shell=True` command runner with regex allowlists or JavaScript `shell-quote` parsers fails whenever the underlying shell grammar diverges from the validator (`CWE-436` Interpretation Conflict). Public advisories across coding harnesses demonstrate repeated bypasses through newlines (`CVE-2025-54377`), Bash indirect expansion (`CVE-2025-58370`), `zsh` validation gaps (`CVE-2025-65946`), and Bash 5.3 function-substitution or glob-drop syntax (`CVE-2026-110204`, `CVE-2026-110205`, `CVE-2026-110206`).

Automatest eliminates shell interpolation at the broker boundary:

- Spawn child processes strictly with `shell=False` and an explicit `argv` array.
- Enforce static rejection of `os.system`, `os.popen`, and `subprocess(..., shell=True)` via `CE-MCP-SHELL-001` and `CE-MCP-SHELL-002` (`addons/secure-by-design/scripts/tool_server_guard.py`), and detect unleased `subprocess.(Popen|run|call)` execution without `CampaignApprovalLease` via `SC12-SUBPROCESS` (`scripts/security/ce_sc12_supply_chain_lint.py`, closing `CVE-2026-51857`).

## 2. Broker `realpath`, role `fileRegex`, and IDE/git RCE sink firewall

Writing directly to `.vscode/settings.json`, `*.code-workspace`, `.git/config`, or `.github/workflows/*` converts a file-edit permission into silent host code execution (`CVE-2025-53536`, `CVE-2025-58372`), and symlink escapes bypass string-prefix ignore checks (`CVE-2025-58373`, `CVE-2026-81837`).

In `AutomatestHQ/chaos-engine`, `scripts/policy/role_write_sandbox.py` canonicalizes every target path with `os.path.realpath` inside `repo_root` (`OUTSIDE_REPO`), enforces per-role regex scopes (`ROLE_WRITE_REGEX`), and blocks `IDE_GIT_SINK_PATTERNS` unless explicitly unlocked by an upfront `BatchApprovalLease`:

| Role (`ROLE_WRITE_REGEX`) | Allowed write pattern | Protected RCE sinks (`IDE_GIT_SINK_PATTERNS`) |
| :--- | :--- | :--- |
| `reviewer`, `auditor`, `groomer`, `backlog-groomer` | `None` (`READ_ONLY_ROLE`) | `.vscode/*` (`settings.json`, `tasks.json`, `launch.json`, `mcp.json`) |
| `architect` | `^docs/.+\.mdx?$` | `*.code-workspace`, `.idea/**` |
| `docs-writer` | `^(?:docs/.+\.mdx?\|README\.md\|CHANGELOG\.md)$` | `.git/**`, `.grok/**` |
| `coder` | `^.+$` (sinks still blocked without lease) | `.github/workflows/*` |

## 3. Loopback CSWSH and DNS-rebinding gates

:::danger Never bind a loopback WebSocket server without `Host`, `Origin`, and a non-empty secret
Binding to `127.0.0.1` does not stop a malicious browser tab from opening a cross-site WebSocket (`CSWSH`) or exploiting DNS rebinding. Missing `Origin`/`Host` validation (`GHSA-5c57-rqjx-35g2`, `CVE-2026-62678`) or permitting an empty room secret (`GHSA-3cj3-hqcr-g934`, `CVE-2026-59723`) escalates any browser visit into local MCP command execution.
:::

Three layers close this vector across the stack:

- **`chaos-control/core/cswsh_origin_gate.py`:** `authorize_upgrade(host=..., origin=..., secret=..., require_origin=...)` rejects non-loopback `Host` headers, empty secrets (`reason: "empty_secret"`), non-HTTP(S) schemes, `@` userinfo tricks, and non-loopback `Origin` headers with `CSWSH_DENIED`, and bounds streaming buffers via `FrameCap(STREAM_FRAME_CAP = 64)`.
- **`shaft/shaft-mcp` (`McpHttpHostOriginFilter.java`):** Enforces loopback `Host` and `Origin` checks on local HTTP transports.
- **`chaos-hub` (migration `016_porc_mcp_pdp_and_cswsh_audit.sql`):** Records denials in immutable WORM table `cswsh_gate_events`.

## 4. Exact-match focus-free atomic patching vs. fuzzy drift

Fuzzy diff matchers (`threshold < 1.0`) silently patch the wrong block when files contain repeated boilerplate, and IDE-buffer patching steals user window focus. In `AutomatestHQ/chaos-control`, `desktop-agent/atomic_patch_applier.py` enforces exact unique replacement:

- Rejects any `fuzzy_threshold < 1.0` with `PATCH_FUZZY_FORBIDDEN`.
- Requires `text.count(old) == 1`; `0` matches return `PATCH_NOT_FOUND` and `> 1` matches return `PATCH_AMBIGUOUS`.
- Preserves original line endings (`\r\n` vs `\n`) and writes through `atomic_write_regular_file` with `focus_disrupted: False`.

## 5. CI Actions cache and release isolation (`GHSA-9ppg-jx86-fqw7`)

Prompt injection embedded in GitHub issue titles or PR metadata can execute on `issues` / `pull_request_target` workflows and poison shared GitHub Actions caches used by later release jobs (`GHSA-9ppg-jx86-fqw7`, `CVE-2025-58371`). Run `ce_sc12_supply_chain_lint.py` in CI to enforce:

- `SC12-UNTRUSTED-EXPR`: blocks unquoted untrusted event expressions (`issue.title`, `pull_request.title`, `comment.body`) inside shell `run:` blocks.
- `SC12-CACHE-POISON`: blocks workflows that mix untrusted triggers (`pull_request_target`, `issues`, `issue_comment`, `discussion_comment`) with release-cache writes.
- `SC12-ARCHIVED-CVE` and `SC12-UNLICENSED-PROMPTS`: flags archived upstream dependencies with unpatched CVEs and prompt repositories carrying `None` SPDX license metadata.

```bash
# Validate IDE/git sink and role write policies plus CE-SC12 CI workflow lint
python3 -c '
from scripts.policy.role_write_sandbox import validate_write
res = validate_write("coder", ".vscode/settings.json", ".")
assert not res.allowed and res.reason == "SINK_DENIED", res
print("Sink blocked:", res.reason)
'
```

## Related

- [Daemonless MCP policy, Cedar arg_* flattening, and zero-pickle code intelligence](/chaos/guides/daemonless-mcp-policy-and-code-intel)
- [Daemonless Linux namespace and seccomp-BPF sandboxing](/chaos/guides/daemonless-kernel-process-sandboxing)
- [Per-action lease matrices, hookless shadow-git, and coding-agent firewalls](/chaos/guides/coding-agent-permissions-and-checkpoints)
- [Six-framework security crosswalk](/chaos/reference/security-crosswalk)
