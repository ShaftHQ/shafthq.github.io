# PG16 JSONB durable agent workflows and typed state graphs

Clean-room architecture for PostgreSQL 16 strict-JSONB durable workflow journals, branch-keyed parallel gather determinism, rate-cap-aware SKIP LOCKED queues, typed state graphs, and monotonic UsageLimits.

Canonical HTML: https://docs.automatest.org/chaos/guides/postgres-durable-agent-workflows
Hub Index: https://docs.automatest.org/llms.txt

The `[DBP-*]` architecture replaces external workflow servers and unsafe Python pickle serializers with a daemonless PostgreSQL 16 strict-`JSONB` step journal in **ChaosHub** (`migrations/018_durable_workflows_locks_and_lineage.sql`), paired with typed finite-state transitions and monotonic quota enforcement across **ChaosEngine**, **ChaosControl**, **SHAFT**, and **ChaosTerminal** (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/dbp-postgres-durable-workflows-light.svg"
    alt="PG16 Strict-JSONB Durable Agent Workflows and Typed State Graph Architecture (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/dbp-postgres-durable-workflows-dark.svg"
    alt="PG16 Strict-JSONB Durable Agent Workflows and Typed State Graph Architecture (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

:::danger Zero-pickle serialization law (`CWE-502`)
ChaosHub forbids Python `pickle`, `dill`, `cloudpickle`, and `DefaultSerializer` (`py_pickle`) across all workflow checkpoints and queue payloads. Every durable record enforces `serialization: "jsonb_v1"` in `chaoshub/schemas/durable_workflow.v1.json`, and `scripts/security/ce_sc12_supply_chain_lint.py` (`SC12-PICKLE`, `SC12-CONDUCTOR-KEY`, `SC12-LOGFIRE`) fails CI if pickle loaders or external SaaS hooks appear.
:::

## 1. PG16 JSONB journal vs external workflow servers

Running durable agent workflows inside PostgreSQL 16 removes separate Temporal, Redis, and Kafka clusters while keeping transactional step checkpoints alongside tenant Row-Level Security (`org_id`).

| Design dimension | PG16 strict-JSONB (`ChaosHub` migration `018`) | External workflow server / `py_pickle` default |
| :--- | :--- | :--- |
| Serialization contract | Strict `JSONB` (`jsonb_v1`, `allow_nan=False`), `0` binary pickle | Default `py_pickle` deserialization (`CWE-502` RCE surface) |
| Parallel `gather` replay | Keyed by `(seq_no, branch_key)` in `durable_operation_outputs` | Positional step counters loop on non-deterministic `asyncio.gather` completion (`#688`) |
| Workflow identity | Explicit 36-char UUID required (`workflow_uuid`) | Empty `workflow_uuid` ghost-forks duplicate runs on recovery (`#759`) |
| Queue claiming under rate caps | `durable_queues` disables `FOR UPDATE SKIP LOCKED` when global rate/concurrency caps apply | Blind `SKIP LOCKED` oversubscribes global rate ceilings |
| Control plane footprint | Single PG16 store with existing `app.org_id` isolation | Separate workflow server, SaaS conductor (`conductor_key`), and global OTel monkey-patching |

## 2. Live PG16 schema and FastAPI workflow endpoints

Migration `018_durable_workflows_locks_and_lineage.sql` in `MohabMohie/chaos-hub` creates `durable_workflow_status`, `durable_operation_outputs`, `durable_queues`, `resource_fifo_leases`, `zdr_interaction_bridges`, and `sop_tag_artifacts`. The `chaoshub/api/batch_b.py` router exposes strict-JSONB workflow and queue endpoints:

```bash
# 1. Start a durable workflow with an explicit 36-char UUID (prevents #759 ghost-forking)
curl -sS -X POST "https://chaoshub.example.internal/api/v1/workflows" \
  -H "Authorization: Bearer ${CHAOSHUB_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "workflow_uuid": "0194b8c0-7a1d-7f2a-9c41-2d8e4b6a1f00",
    "workflow_name": "pr-verification-graph",
    "serialization": "jsonb_v1",
    "isolation_tier": "sandboxed",
    "input": {"repo": "AutomatestHQ/shaft", "pr": 8602}
  }'

# 2. Record a branch-keyed parallel step output (deterministic across gather order)
curl -sS -X POST "https://chaoshub.example.internal/api/v1/workflows/0194b8c0-7a1d-7f2a-9c41-2d8e4b6a1f00/steps" \
  -H "Authorization: Bearer ${CHAOSHUB_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "seq_no": 2,
    "branch_key": "spotbugs-shard-1",
    "action_name": "run_static_gate",
    "reads": ["repo", "pr"],
    "writes": {"spotbugs_clean": true}
  }'

# 3. Claim queued work with rate-cap-aware locking and move terminal faults to DEAD_LETTER
curl -sS -X POST "https://chaoshub.example.internal/api/v1/workflows/queues/ci-verify/claim" \
  -H "Authorization: Bearer ${CHAOSHUB_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"worker_id": "worker-01", "global_rate_cap": 4}'
```

When a scheduled or queued job fails deserialization or exhausts retries, `POST /api/v1/workflows/queues/tasks/{task_id}/fail` parks that single item in `DEAD_LETTER` without halting the global scheduler (`#930`/`#931`).

## 3. Typed state graphs and monotonic child UsageLimits

In `AutomatestHQ/chaos-engine`, `scripts/orchestration/typed_state_graph.py` and `scripts/orchestration/usage_budget_ledger.py` enforce explicit graph transitions and hierarchical quotas:

- **`TypedStateGraph` (`BaseNode.allowed_next`):** Every node declares its legal outgoing target types (`allowed_next`). Returning an undeclared node raises `InvalidTransitionError`, and exceeding `max_steps` raises `MaxStepsExceededError`.
- **Strict JSON state validation (`validate_json_state`):** Rejects `NaN`, `Infinity`, booleans masquerading as integers, missing required keys, and unexpected fields when `additionalProperties` is `false`.
- **Child-propagated `UsageLimits` (`UsageBudgetLedger`):** Clamps child subagent limits (`request_limit`, `tool_calls_limit`, `total_tokens_limit`, `cost_limit`, `unmeasured_requests_limit`) to the parent's remaining budget so delegated workers cannot escape quota ceilings (`#17485`).
- **Preserved partial responses (`UsageExceededError`):** Retains `partial_records` when a step crosses a limit so operators never lose diagnostic output (`#11480`).

```python
from scripts.orchestration.usage_budget_ledger import UsageBudgetLedger, UsageLimits

parent = UsageBudgetLedger(
    limits=UsageLimits(request_limit=20, tool_calls_limit=40, total_tokens_limit=120_000),
    agent_id="orchestrator",
)
# Remaining budget clamps any child subagent ledger monotonically
print(parent.remaining())
```

## 4. Cross-repo CVE defenses and operator HUD

Clean-room defenses studied from `pydantic-ai` advisories and `dbos-transact-py` failure modes span all four sibling runtimes:

| Component | Shipped / tracked module | Defense enforced |
| :--- | :--- | :--- |
| **ChaosEngine** | `scripts/security/ce_sc12_supply_chain_lint.py` (live) | Blocks `pickle.load`/`DefaultSerializer` (`CWE-502`), `conductor_key`, and `logfire.configure` |
| **ChaosControl** | `core/linear_jwt_scrubber.py` (live) | `scrub_jwts_linear` redacts JWTs in `O(N)` time, closing quadratic ReDoS (`GHSA-5m5q-5qj4-gx9h`) |
| **ChaosControl** | `relay-server/ssrf_and_oauth_guard.py` & `core/lease_verifier.py` (live) | Rejects IPv6 `%zone_id` metadata SSRF (`CVE-2026-107289`) and validates leases before deferral |
| **SHAFT** | `ComposableMcpToolset` & `BoundedStreamReader` (shipped via PR `#8602`; consolidated `AutomatestHQ/shaft#8571` remains tracked/open) | Pure-Java 25 filtered/prefixed MCP toolsets, hard-byte HTTP cap ignoring forged `Content-Length` (`CVE-2026-107294`), and scrubbed exception spans (`CVE-2026-107291`) |
| **ChaosTerminal** | `CompanionHudAlerts` (`PILL_DLQ`, `PILL_QUOTA`, `PILL_ACP_QUOTA`, live) | Zero-SIGWINCH dead-letter and quota burn-rate HUD pills |

## Related

- [Event-sourced agent state and 5-pattern stuck-loop breakers](/chaos/guides/event-sourced-agents-and-stuck-detection)
- [Multi-agent state lineage and replay fixtures](/chaos/guides/multi-agent-state-lineage)
- [ChaosHub On-Prem v1.4 AG-UI 1.0 streaming guide](/chaos/guides/chaoshub-agui-streaming)
- [Six-framework security crosswalk](/chaos/reference/security-crosswalk)
