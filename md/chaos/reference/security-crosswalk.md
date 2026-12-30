# Six-framework security crosswalk

Maps verified ChaosEngine preventive rules and guard classes across CWE, OWASP Agentic and LLM Top 10, MITRE ATT&CK v19.1, MITRE ATLAS, MITRE D3FEND, and NIST AI RMF 1.0.

Canonical HTML: https://docs.automatest.org/chaos/reference/security-crosswalk
Hub Index: https://docs.automatest.org/llms.txt

# Six-framework security crosswalk

Chaos Engine enforces pre-execution checks through `harness/hooks/matchers.json`, `harness/hooks/guard_policies/w2_barriers.py`, `scripts/ci/skill_security.py`, `scripts/security/ce_sc12_supply_chain_lint.py`, and `addons/secure-by-design/scripts/tool_server_guard.py`. The matrix below maps shipped rule IDs and guard classes across six public security frameworks.

## Verified preventive rule crosswalk

| Rule ID / Guard Class | Source Module (`AutomatestHQ/chaos-engine`) | CWE | OWASP Agentic / LLM Top 10 | MITRE ATT&CK v19.1 | MITRE ATLAS | MITRE D3FEND | NIST AI RMF 1.0 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CE-MCP-SHELL-001` (`os.system`, `os.popen`, `commands`) | `tool_server_guard.py` | CWE-78 | LLM06 / ASI-02 | T1059 | AML.T0051 | D3-PSA | MANAGE 2.2 |
| `CE-MCP-SHELL-002` (`subprocess shell=True`) | `tool_server_guard.py` | CWE-78 | LLM06 / ASI-02 | T1059 | AML.T0051 | D3-PSA | MANAGE 2.2 |
| `CE-MCP-ARG-001` (unvalidated `additional_args` / `extra_args`) | `tool_server_guard.py` | CWE-88 | LLM01 / ASI-02 | T1059 | AML.T0053 | D3-CV | MEASURE 2.7 |
| `CE-MCP-AUTH-001` (unauthenticated handler / wildcard bind) | `tool_server_guard.py` | CWE-287 | LLM06 / ASI-03 | T1190 | AML.T0053 | D3-AA | GOVERN 1.4 |
| `CE-MCP-PATH-001` (unconfined file path op) | `tool_server_guard.py` | CWE-22 | LLM06 / ASI-02 | T1083 | AML.T0053 | D3-FAPA | MANAGE 2.3 |
| `CE-MCP-EXEC-001` (`eval`, `exec`, `compile`) | `tool_server_guard.py` | CWE-94 | LLM05 / ASI-05 | T1059 | AML.T0051 | D3-PSA | MEASURE 2.7 |
| `CE-MCP-LEASE-001` (unleased mutation / non-loopback HTTP) | `tool_server_guard.py` | CWE-287 | LLM06 / ASI-03 | T1078 | AML.T0053 | D3-AA | MANAGE 2.4 |
| `CE-MCP-ANNOT-001` (contradictory MCP tool hints) | `tool_server_guard.py` | CWE-863 | LLM06 / ASI-04 | T1078 | AML.T0053 | D3-DLV | MAP 1.5 |
| `CE-MCP-LOOPBACK-001` (non-loopback bind without TLS) | `w2_barriers.py` | CWE-319 | LLM06 / ASI-03 | T1040 | AML.T0053 | D3-CTS | GOVERN 1.4 |
| `CE-MCP-BEARER-001` (literal bearer token `< 16` chars) | `w2_barriers.py` | CWE-798 | LLM02 / ASI-03 | T1552 | AML.T0025 | D3-CH | GOVERN 1.7 |
| `CE-SC10` (package-index / registry redirects) | `scripts/ci/skill_security.py` | CWE-829 | LLM03 / ASI-04 | T1195 | AML.T0010 | D3-CV | MAP 4.1 |
| `CE-SC11` / `CE-SC11-MCP` (unsafe `git reset --hard`, unpinned pull, pipe-to-shell) | `scripts/ci/skill_security.py` | CWE-829 | LLM03 / ASI-04 | T1195 | AML.T0010 | D3-PSA | MAP 4.1 |
| `CE-SC12` (telemetry off in child MCP + supply-chain lint) | `mcp_cli_lease.py`, `ce_sc12_supply_chain_lint.py` | CWE-359 | LLM02 / ASI-04 | T1041 | AML.T0025 | D3-CTS | GOVERN 1.7 |
| `CE-POLICY-SIG-DENY` (unsigned policy or hook tamper) | `guard_policies/` | CWE-345 | LLM03 / ASI-08 | T1562 | AML.T0010 | D3-MAN | GOVERN 1.4 |
| `CE-MAIN-CHECKOUT-DENY` (direct writes outside worktree) | `guard_policies/` | CWE-732 | LLM06 / ASI-05 | T1485 | AML.T0053 | D3-FAPA | MANAGE 2.2 |
| `CE-STATE-IMMUTABLE-001` (tampering with immutable state) | `guard_policies/` | CWE-284 | LLM06 / ASI-05 | T1485 | AML.T0053 | D3-FAPA | MANAGE 2.2 |
| `CE-R1-FREEZE-DENY` / `CE-STACK-ALLOWLIST-DENY` | `guard_policies/` | CWE-840 | LLM06 / ASI-08 | T1562 | AML.T0053 | D3-OLV | GOVERN 1.5 |
| `CE-WRAPPER-DENY` (shell wrapper inside hook/settings JSON) | `w2_barriers.py` | CWE-78 | LLM06 / ASI-02 | T1059 | AML.T0051 | D3-PSA | MANAGE 2.2 |
| `CE-SCHEDULER-001` (opt-in `CHAOS_ENGINE_REQUIRE_SCHEDULER=1`) | `w2_barriers.py` | CWE-400 | LLM10 / ASI-02 | T1499 | AML.T0053 | D3-OLV | MANAGE 2.4 |
| Destructive `git` barrier (`clean -f`, `reset --hard`, `restore .`) | `w2_barriers.py` | CWE-732 | LLM06 / ASI-05 | T1485 | AML.T0053 | D3-PSA | MANAGE 2.2 |
| Secret, literal credential, and ToS token barrier | `w2_barriers.py` | CWE-798 | LLM02 / ASI-06 | T1552 | AML.T0025 | D3-CH | MEASURE 2.10 |
| PAN / trace / HAR redaction barrier before upload | `w2_barriers.py` | CWE-359 | LLM02 / ASI-06 | T1041 | AML.T0025 | D3-CV | MEASURE 2.10 |
| Host config rewrite guard (`.claude/settings(.local)?.json`, `.grok/config.toml`, `.codex/config.toml`, `.mcp.json`) | `w2_barriers.py` | CWE-276 | LLM06 / ASI-08 | T1543 | AML.T0053 | D3-FA | GOVERN 1.4 |
| Untrusted model weight, AGPL, and remote-code loader guard | `w2_barriers.py` | CWE-829 | LLM03 / ASI-04 | T1195 | AML.T0010 | D3-FA | MAP 4.1 |
| `REVIEW_CONFIRM_BYPASS_DENY` (`REVIEWING` phase synthetic input guard) | `w2_barriers.py` | CWE-290 | LLM06 / ASI-09 | T1056 | AML.T0053 | D3-OLV | MANAGE 2.3 |

:::info
Framework IDs map Chaos Engine preventive controls to standard categories for audit triage (`D3-PSA`, `D3-FA`, `D3-FAPA`, `D3-CH`, `D3-CTS`, `D3-AA`, `D3-MAN`, `D3-CV`, `D3-DLV`, `D3-OLV`; `AML.T0010`, `AML.T0025`, `AML.T0051`, `AML.T0053`). Verify active hook bindings against your installed Chaos Engine commit.
:::

## Run the static guard locally

```bash
python3 .chaos-engine/addons/secure-by-design/scripts/tool_server_guard.py --help
python3 .chaos-engine/install.py doctor --project . --json
```

## Related

- [Multi-agent gateway security and mobile device leases](/chaos/reference/multi-agent-gateway-security-and-mobile-leases)
- [Hooks and lifecycle reference](/chaos/reference/hooks-and-lifecycle)
- [Desktop architecture and safety](/chaos/reference/desktop-architecture-and-safety)
- [Troubleshooting and recovery](/chaos/troubleshooting/)
