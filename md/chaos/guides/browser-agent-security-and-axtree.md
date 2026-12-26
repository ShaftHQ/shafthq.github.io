# Browser-agent security and AXTree architecture

Four defense layers for production browser automation agents covering RFC-3986 deny-wins URL allowlists, out-of-band vault secret typing, modal-prioritized AXTree budgets, and WebDriver BiDi vs raw CDP.

Canonical HTML: https://docs.automatest.org/chaos/guides/browser-agent-security-and-axtree
Hub Index: https://docs.automatest.org/llms.txt

# Browser-agent security and AXTree architecture

Browser automation agents operate on untrusted DOM content and cross-origin redirects. Clean-room lessons from `browser-use` advisories (`CVE-2025-47241`, `CVE-2026-136453`, `CVE-2026-136447`) establish four mandatory defense layers (`BRU-DOC-E1`).

## Four mandatory defense layers

| Layer | Threat Addressed | Required Enforcement |
| :--- | :--- | :--- |
| **1. Canonical URL allowlist** | HTTP userinfo spoofing (`https://allowed.example.com@example.org`), IPv6-mapped loopback, trailing dots, and cross-domain redirects | Parse with RFC-3986 deny-wins normalization before every navigation and redirect hop |
| **2. Out-of-band vault typing** | Prompt-injected credential leaks into LLM context, logs, or screenshots | Verify frame origin before vault-backed `Input.insertText`; scrub multi-encoded secret echoes; mask password bounding boxes in screenshots |
| **3. Modal-prioritized AXTree** | Token blow-up and hidden-iframe clickjacking | Budget Tier-0 active modal/dialog nodes first, prune off-screen noise, and tag untrusted page text as inert data |
| **4. WebDriver BiDi vs raw CDP** | Chromium-only lock-in and exposed personal browser sessions | Default to cross-browser WebDriver BiDi in isolated contexts; allow Chromium CDP only as an explicit fast-path without attaching to personal Chrome |

## Protocol comparison

- **WebDriver BiDi (default):** Cross-browser standardization (Chromium, Firefox, WebKit roadmap), isolated test contexts, structured events, and predictable CI parity in **SHAFT**.
- **Raw CDP (opt-in fast-path):** Useful only for Chromium-specific tracing or frame-locked capture inside ephemeral pipe-attached contexts (`--remote-debugging-pipe`), never via open TCP debug ports on developer workstations.

## Do-not-adopt firewall

- **`browser-use/workflow-use` (`AGPL-3.0`):** Strictly excluded from permissive MIT/Apache-2.0 repositories.
- **Unsandboxed secret-bearing REPLs:** Never expose credentials as Python or JavaScript variables inside agent-editable code interpreters.
- **Personal-browser remote debugging:** Never attach automation agents to a logged-in foreground developer profile.

## Verify locally

```bash
# Run Wave DOC-W5 security guide and SVG contract checks
node --test tests/wave-doc-w5-contracts.test.mjs
```

## Related

- [Tool middleware and egress guards](/chaos/guides/tool-middleware-and-egress-guards)
- [Daemonless kernel process sandboxing](/chaos/guides/daemonless-kernel-process-sandboxing)
- [Agentic harness security architecture](/chaos/guides/agentic-harness-security-architecture)
- [SHAFT cached AI self-healing and ARIA snapshots](/shaft/guides/cached-ai-self-healing-and-aria-snapshots)
