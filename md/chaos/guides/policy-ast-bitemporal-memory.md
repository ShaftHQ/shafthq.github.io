# Structural AST rules, Cedar residual policy, and bi-temporal memory

Architecture reference for stdlib relational AST guard rules, Cedar-style forbid-over-permit residual evaluation, hardened MCP gateway proxying, 3-tier repo packing, and bi-temporal knowledge lineage across SQLite WAL and PG16.

Canonical HTML: https://docs.automatest.org/chaos/guides/policy-ast-bitemporal-memory
Hub Index: https://docs.automatest.org/llms.txt

The `[CEG-*]` governance and knowledge architecture unites stdlib relational AST guard rules, Cedar-style `forbid > permit` residual authorization, hardened MCP gateway proxying, 3-tier token-bounded repository packing, and bi-temporal knowledge lineage across **ChaosEngine** and **ChaosHub** (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/ceg-bitemporal-policy-light.svg"
    alt="Structural AST Rules, Cedar Residual Policy and Bi-Temporal Knowledge Lineage (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/ceg-bitemporal-policy-dark.svg"
    alt="Structural AST Rules, Cedar Residual Policy and Bi-Temporal Knowledge Lineage (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. Declarative relational AST rules and opt-in `ast-codemod`

Regex lints break across multiline calls and comments, while third-party rule engines carry copyleft or proprietary-EULA constraints (`semgrep` `LGPL-2.1` + Rules License competing-SaaS ban; `gitleaks-action@v2+` proprietary EULA). In `AutomatestHQ/chaos-engine`, `scripts/ast_rules.py` implements a clean-room stdlib Python AST relational engine paired with the opt-in `addons/ast-codemod/` addon (`addons/ast-codemod/scripts/ast_codemod_ctl.py`):

- **Validated relational clauses (`load_rule`):** Supports `inside`, `has`, `follows`, and `precedes` and requires every relational clause to declare an explicit `stopBy: "neighbor" | "end"` (raising `RuleLoadError` otherwise). Standalone `not:` rules without a positive `kind` or `pattern` anchor are rejected fail-closed.
- **Safe metavariable rewrites (`apply_fix`):** Expands `$METAVAR` bindings from `Match.binds` and raises `UnboundMetavarError` if any template token was not bound during matching.

## 2. Cedar-style `forbid > permit` and residual evaluation

In `AutomatestHQ/chaos-engine`, `harness/runtime/policy_eval.py` implements default-deny policy evaluation with explicit `forbid` precedence and two-phase residual evaluation:

| Function | Behavior | Mandatory security invariant |
| :--- | :--- | :--- |
| `evaluate(principal, action, resource, context, policy_set)` | Evaluates all matching `forbid` and `permit` rules; returns `Decision.DENY` on any `forbid` or on zero permits (`default-deny`) | `forbid` always overrides `permit` |
| `evaluate_partial(...)` | Returns `Decision.DENY` immediately if a known `forbid` fires; otherwise returns `Decision.RESIDUAL` with `reasons=("reverify",)` and sorted `unknown_attributes` | `RESIDUAL` is never treated as `ALLOW`; callers must run full `evaluate()` once runtime attributes resolve |
| `validate_schema(rows)` | Validates every policy row carries an `id` and an `effect` in `{"permit", "forbid"}` | Fails closed on malformed policy bundles |

In `MohabMohie/chaos-hub`, `POST /api/v1/policy/cedar/evaluate` mirrors this contract on the control plane and records every decision in PostgreSQL 16 migration `020_bitemporal_knowledge_edges.sql` inside the WORM table `cedar_policy_decisions` (`trg_cedar_policy_decisions_immutable`, `trg_cedar_policy_decisions_no_truncate`).

## 3. Hardened MCP proxy (`mcp_gateway.py`) and 3-tier repo packer

`AutomatestHQ/chaos-engine` hardens local MCP proxying in `harness/runtime/mcp_gateway.py` and bounds repository exploration in `harness/runtime/repo_packer.py`:

- **`strip_authorization(headers, proxy_terminates)`:** Requires an explicit `proxy_terminates` boolean (no default value); pass `proxy_terminates=True` when the proxy terminates client auth so inbound `Authorization` headers are dropped before forwarding to upstream MCP servers.
- **`reject_path_slashes(value, allow_path_slashes=False)` & `reject_undeclared(payload, declared)`:** Rejects `/` and `%2f` path-parameter injection and undeclared query/cookie keys.
- **`host_origin_status(host, origin)` & `reject_circular_mount(mounts)`:** Returns HTTP `421` (`Misdirected Request`) whenever `Host` or `Origin` leaves loopback (`127.0.0.1` / `localhost`) and rejects circular server mounts.
- **3-tier `pack(root, budget_tokens)` (`repo_packer.py`):** Skips symlinks and `.git`, checks real-path containment inside `root`, and degrades cleanly from `full` -> `signatures` (`def `/`class ` headers) -> `tree_only` to stay inside `budget_tokens`.

## 4. Bi-temporal knowledge lineage (SQLite WAL and PG16)

Overwriting graph edges destroys historical truth when a symbol or architecture decision changes. Both `chaos-engine` and `chaos-hub` maintain bi-temporal validity (`valid_at` / `invalid_at`) alongside transaction time (`created_at` / `expired_at`):

- **Local SQLite WAL (`chaos-engine/harness/runtime/bitemporal_graph.py`):** `GraphStore.add_edge()` retires contradicting active edges non-destructively by stamping `invalid_at`, `expired_at`, and `superseded_by_edge_id`. `query_graph(as_of_valid=..., as_of_tx=...)` supports point-in-time replay, and `verify_index_manifest()` prevents silent embedding-model or dimension drift.
- **Incremental delta lineage (`chaos-engine/harness/runtime/delta_indexer.py`):** `sync_paths()` and `sync()` hash live files (`SHA-256`), chunk code deterministically with `cast_chunk_file()`, retire deleted files via `expire_subject()`, and short-circuit `NONRETRY = {400, 401, 403, 404, 422}` responses via `should_retry()` to prevent 4xx retry storms.
- **Control-plane PG16 (`chaos-hub` migration `020_bitemporal_knowledge_edges.sql`):** Stores tenant-isolated (RLS) `knowledge_edges` (`valid_from` / `valid_to`, `tx_created_at` / `tx_expired_at`, `superseded_by`) and `knowledge_source_lineage` behind `POST /api/v1/knowledge/edges`, `POST /api/v1/knowledge/edges/search`, and `POST /api/v1/knowledge/lineage/reconcile`.

```sql
-- Point-in-time bi-temporal query against ChaosHub PG16 knowledge_edges (migration 020)
SELECT edge_id, subject_id, predicate, object_id, fact_summary, valid_from, valid_to, tx_created_at, tx_expired_at
FROM knowledge_edges
WHERE group_id = 'repo:chaos-engine'
  AND valid_from <= TIMESTAMPTZ '2026-12-22T00:00:00Z'
  AND (valid_to IS NULL OR valid_to > TIMESTAMPTZ '2026-12-22T00:00:00Z')
  AND tx_expired_at IS NULL
ORDER BY valid_from DESC;
```

## Related

- [Daemonless MCP policy, Cedar arg_* flattening, and zero-pickle code intelligence](/chaos/guides/daemonless-mcp-policy-and-code-intel)
- [Agent memory architecture, bounded MemFS, and zero-pickle GEPA](/chaos/guides/agent-memory-and-prompt-compilation)
- [PG16 JSONB durable agent workflows and typed state graphs](/chaos/guides/postgres-durable-agent-workflows)
- [Six-framework security crosswalk](/chaos/reference/security-crosswalk)
