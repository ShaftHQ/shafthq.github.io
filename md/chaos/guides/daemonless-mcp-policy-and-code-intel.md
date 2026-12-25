# Daemonless MCP policy, Cedar arg_* flattening, and zero-pickle code intelligence

Architecture reference for post-normalization Cedar arg_* evaluation, tools_override description sanitization, ChaosHub PORC httpv1 PDP, SHAFT JDK 25 JavacTask dirty-file overlays, and component-SPDX auditing.

Canonical HTML: https://docs.automatest.org/chaos/guides/daemonless-mcp-policy-and-code-intel
Hub Index: https://docs.automatest.org/llms.txt

The `[THS-*]` security and code-intelligence architecture combines daemonless MCP policy evaluation, post-normalization Cedar `arg_*` flattening, ChaosHub PORC `httpv1` WORM auditing, and zero-pickle JDK 25 `JavacTask` AST overlays across **ChaosEngine**, **ChaosControl**, **ChaosHub**, **SHAFT**, and **ChaosTerminal** (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/ths-daemonless-mcp-code-intel-light.svg"
    alt="Daemonless MCP Policy, Cedar arg_* Flattening and Zero-Pickle Code Intelligence (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/ths-daemonless-mcp-code-intel-dark.svg"
    alt="Daemonless MCP Policy, Cedar arg_* Flattening and Zero-Pickle Code Intelligence (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. Post-normalization Cedar `arg_*` and fail-risky hints

Evaluating authorization policies before argument normalization lets percent-encoded paths, Unicode NFKC lookalikes, or IEEE-754 integers beyond `2^53` bypass static guards (the ordering pitfall recorded in `toolhive#6133`). In `AutomatestHQ/chaos-control`, `core/cedar_mcp_args.py` normalizes every MCP argument before Cedar evaluation:

| Control | Live symbol (`chaos-control/core/cedar_mcp_args.py`) | Enforced invariant |
| :--- | :--- | :--- |
| Precision bound | `deny_inexact_numbers()` (`MAX_SAFE_INT = 2**53`) | Rejects integers and floats outside `[-2^53, 2^53]` or non-finite floats with `DENY_INEXACT_NUMBER` |
| Canonical flattening | `normalize_mcp_value()`, `flatten_arg_attrs()` | Applies `unquote`, Unicode `NFKC`, slash folding, then flattens scalars to `arg_<key>` and nested structures to `arg_<key>_present` |
| Traversal gate | `deny_normalized_path_traversal()`, `PathParts()` | Scans flattened and nested strings after normalization and rejects `..`, `/etc/`, and `/proc/` with `DENY_PATH_TRAVERSAL` |
| Fail-risky hint cache | `cache_tools_list_hints()`, `cached_hint()`, `authorize_mcp_call()` | Trusts only server-supplied `tools/list` annotations; missing hints stay `fail_risky = True` and client-forged `readOnlyHint` values on `tools/call` are ignored |

In `AutomatestHQ/chaos-engine`, `harness/runtime/mcp_cli_config.py` sanitizes untrusted tool metadata through `sanitize_tool_description(text, max_chars=OVERRIDE_DESC_MAX)` (`OVERRIDE_DESC_MAX = 160`) and applies pinned `tools_override` / `toolsOverride` definitions before model exposure. `harness/runtime/mcp_cli_lease.py` evaluates `evaluate_broker_policy()` to enforce `enableTools` / `disableTools` selectors, `assert_tool_role_allowed`, `denied_digests` sticky-deny, and canonical arg-digest HITL fencing via `approved_digests`. Upfront single-approval enforcement (`MAX_APPROVALS = 1`) lives in `AutomatestHQ/chaos-control` (`security/chaos_crypto.py` and `core/cedar_mcp_args.py`).

## 2. Host-gateway egress denial, LSP heap caps, and ChaosHub PORC PDP

Docker-sidecar MCP managers add two to three containers per local tool server and expose raw-TCP `dnsmasq` blind spots (`toolhive#5640`). Automatest replaces container sidecars with three lightweight local controls:

- **Host-gateway and IPv6 zone denial (`chaos-control/core/host_gateway_egress.py`):** `deny_host_gateway_egress()` blocks container host-gateway aliases (`DENY_HOST_GATEWAY`) and scoped IPv6 zone identifiers (`has_ipv6_zone`, `IPV6_ZONE_DENIED`).
- **Bounded LSP worker lifecycle (`chaos-control/core/lsp_worker_lifecycle.py`):** Pins language servers to `LSP_HEAP_CAP = "-Xmx1024m"` via `lsp_launch_env()`, serializes workspace access with `LspWorkspaceLock` (`WORKSPACE_LOCK_BUSY`), and enforces `POST_EXIT_GRACE_S = 3.0` with `StdioWorkerRetry` (`HEALTHY_RETRY_RESET_S = 60.0`) instead of `-Xmx3G` JDTLS daemons.
- **External PORC `httpv1` PDP (`MohabMohie/chaos-hub`):** Exposes `POST /api/v1/policy/mcp/porc` backed by PostgreSQL 16 migration `016_porc_mcp_pdp_and_cswsh_audit.sql`. Decisions write to an immutable WORM table (`porc_policy_decisions` guarded by `trg_porc_policy_decisions_immutable` and `trg_porc_policy_decisions_no_truncate`) with hash-chained verification (`verify_porc_chain`).

```bash
# in chaos-hub: run the zero-pickle AST audit
python3 scripts/ci/check_zero_pickle.py

# in chaos-engine: run the CE-SC12 supply-chain lint against the repo root
python3 scripts/security/ce_sc12_supply_chain_lint.py .
```

## 3. Zero-pickle JDK 25 `JavacTask` overlay and Streamable-HTTP `202` ping

:::info Upstream tracking status
`JdkDirtyFileSymbolOverlay`, `ShaftCodeExploreSlicer`, and `StreamableHttpPingCoordinator` are shipped on `AutomatestHQ/shaft` `main` (`+0` Maven runtime dependencies). Consolidated issue `AutomatestHQ/shaft#8571` remains open to track remaining Wave SH-W7 integration items.
:::

Instead of spawning a `~500 MB` `-Xmx3G` JDTLS server or loading `.pkl` symbol caches (which exposed `GHSA-pp6p-xvxf-8hhx`, CWE-502 untrusted-repo deserialization), `AutomatestHQ/shaft` pairs pre-indexed code graphs with in-process JDK 25 parsing:

- **`JdkDirtyFileSymbolOverlay` (`shaft-mcp`):** Calls JDK `JavacTask.parse()` with `-proc:none` to extract `SymbolRange(kind, name, startLine, endLine)` spans for dirty worktree files, keyed by `(mtime, sha256, pomHash)` with zero `.pkl` files on disk.
- **`ShaftCodeExploreSlicer` (`shaft-mcp`):** Returns token-bounded code slices (`explore(root, query, maxFiles, maxChars)`) without loading full workspace ASTs into prompt context.
- **`StreamableHttpPingCoordinator` (`shaft-mcp`):** Correlates server-initiated Streamable-HTTP JSON-RPC pings so matching client replies return HTTP `202 Accepted` (preventing reconnect storms), sets `CACHE_CONTROL_HEADER = "private, no-store"`, and enforces dual `tools/list` + `tools/call` stage narrowing (`requireAllowedStageTool`, returning JSON-RPC `-32601` for out-of-stage direct calls).

```java
// Pure-JDK 25 dirty-file symbol parsing and dual stage narrowing (+0 Maven deps)
var spans = JdkDirtyFileSymbolOverlay.parseSymbols(
    "LoginFlow.java",
    "class LoginFlow { void signIn() {} }"
);
StreamableHttpPingCoordinator.requireAllowedStageTool("shaft_code_explore", java.util.Set.of("shaft_code_explore"));
```

## 4. Component-SPDX cross-import audit and HUD pills

:::danger Check cross-boundary imports inside mixed-license repositories
A file header claiming `MIT` is not safe to vendor if it imports utilities from a `GPL-3.0-or-later` sibling package (the cross-boundary import lesson from `solidlsp/ls.py` importing `serena.util.*`). Always audit both package-level manifests and file-level imports.
:::

`AutomatestHQ/chaos-engine` enforces deterministic `CE-SC12` lint rules in `scripts/security/ce_sc12_supply_chain_lint.py` alongside `ChaosTerminal`'s `CompanionHudAlerts` pills (`PILL_MCP_UNPINNED`, `PILL_MCP_COPYLEFT`, `PILL_LSP_HEAP`, `PILL_SBX_BLK`):

| Rule ID | Blocked anti-pattern |
| :--- | :--- |
| `SC12-MIT-GPL` | Mixed-license cross-boundary imports between permissive and `GPL`/`AGPL` modules |
| `SC12-PICKLE` | `pickle` / `.pkl` cache deserialization (`GHSA-pp6p-xvxf-8hhx`) |
| `SC12-UVX-GIT` | Unpinned `uvx --from git+...` execution from mutable Git refs |
| `SC12-MCP-UNPINNED` | Unpinned or floating `@latest` `npx`, `uvx`, and `bunx` MCP package execution |
| `SC12-SHA-NONE` | Auto-downloaded runtime binaries missing SHA-256 verification (`RuntimeDependency.sha256=None`) |

## Related

- [Daemonless Linux namespace and seccomp-BPF sandboxing](/chaos/guides/daemonless-kernel-process-sandboxing)
- [Structural AST rules, Cedar residual policy, and bi-temporal memory](/chaos/guides/policy-ast-bitemporal-memory)
- [Multi-agent gateway security and mobile leases](/chaos/reference/multi-agent-gateway-security-and-mobile-leases)
- [Six-framework security crosswalk](/chaos/reference/security-crosswalk)
- [SHAFT MCP server guide](/shaft/agentic/mcp)
