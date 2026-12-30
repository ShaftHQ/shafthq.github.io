# Tool middleware, browser egress SSRF, and subtree license traps

Defend browser agents against SSRF and arbitrary file uploads, substitute opaque secret placeholders outside LLM context, trace locally with OTel, and catch ELv2/AGPL subtree license traps.

Canonical HTML: https://docs.automatest.org/chaos/guides/tool-middleware-and-egress-guards
Hub Index: https://docs.automatest.org/llms.txt

# Tool middleware, browser egress SSRF, and subtree license traps

Clean-room analysis of `Skyvern`, `E2B`, `AgentOps`, and `Composio` (`SEC-DOC-E1`) highlights how browser egress bypasses, arbitrary upload paths, cloud telemetry defaults, and hidden subtree licenses silently compromise agentic stacks.

## Core runtime defenses

| Defense | Upstream Incident / Lesson | Automatest Guard |
| :--- | :--- | :--- |
| **Upload path confinement** | `CVE-2026-59807` (CVSS 8.9): missing upload-path check enabled prompt-injected exfiltration of `~/.ssh` keys | Enforce `assertSafeFileUploadPath` / `O_NOFOLLOW` confinement before any file-upload tool call |
| **Fail-closed SSRF egress classifier** | `CVE-2026-134533` (`classify_url` bypass) and Azure WireServer `168.63.129.16` | Block loopback, RFC 1918, link-local, metadata (`169.254.169.254`), and WireServer (`168.63.129.16`) targets via `BrowserEgressPolicyGuard` |
| **Opaque secret placeholders** | Raw tokens passed through LLM prompts and tool transcripts | Use randomized placeholders (such as `$CC_SEC_*`) substituted strictly at the execution boundary outside model context |
| **Fail-closed sandbox ports & proxy** | `exposeLocalhostPorts` and proxy bypass defaults | Keep localhost ports unexposed by default, verify `symlinkTargetType`, and route outbound traffic through explicit allowlists |
| **Local-only OTel tracing** | Default-ON SDK telemetry uploading prompts/env vars every `30s` | Emit redacted local OpenTelemetry GenAI spans only; disable vendor phone-home endpoints |

## Subtree license-trap audit checklist

A root `MIT` badge does **not** certify the full repository tree:

1. **Walk every nested `LICENSE*` file** (for example `AgentOps` declares root `MIT`, while `app/LICENSE` covering the self-hosted dashboard/API stack is non-OSS **`Elastic License 2.0` (`ELv2`)**).
2. **Quarantine `AGPL-3.0` engines** (such as `Skyvern`) strictly as conceptual references with zero copied code and zero adopted packages.
3. **Cross-check registry classifiers against repository licenses** (for example PyPI metadata declaring `Apache-2.0` while root `LICENSE` is `MIT`).
4. **Watch transitive JS/archive supply-chain advisories** (such as `undici` and `tar` CVEs) and pin clean lockfiles.

## Usage posture in SHAFT and Chaos Control

- Pair **`BrowserEgressPolicyGuard`** with deterministic selector-first checks before invoking any AI fallback.
- Use **`LocalVaultTotpGenerator`** for isolated local 2FA test state instead of hosted third-party OAuth token custody.
- Compose tool execution through explicit pre-check, secret-redaction, upload-path, and post-execution middleware stages (`MAX_APPROVALS = 1`).

## Verify locally

```bash
# Run Wave DOC-W5 egress guard and license firewall checks
node --test tests/wave-doc-w5-contracts.test.mjs
```

## Related

- [Browser-agent security and AXTree architecture](/chaos/guides/browser-agent-security-and-axtree)
- [Coding agent permissions and checkpoints](/chaos/guides/coding-agent-permissions-and-checkpoints)
- [Policy AST and bi-temporal memory](/chaos/guides/policy-ast-bitemporal-memory)
- [Security crosswalk](/chaos/reference/security-crosswalk)
