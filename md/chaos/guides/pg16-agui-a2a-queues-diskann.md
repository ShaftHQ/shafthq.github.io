# Single-store PG16 ChaosHub architecture

Single-store PostgreSQL 16 control plane uniting AG-UI 1.0/1.1 interrupt leases, PGMQ fair-tenant queues with RLS, A2A v1.0.1 signed agent cards, and filtered StreamingDiskANN with HNSW fallback.

Canonical HTML: https://docs.automatest.org/chaos/guides/pg16-agui-a2a-queues-diskann
Hub Index: https://docs.automatest.org/llms.txt

# Single-store PG16 ChaosHub architecture

ChaosHub consolidates agent streaming, durable fair-tenant queues, federated discovery, and filtered vector retrieval inside a **single PostgreSQL 16 store** (`0` Redis, Kafka, Temporal, or Qdrant sprawl; `zero-pickle`; `CHQ-DOC-E1`).

<img
  src="/img/chaos/chq-single-store-pg16-light.svg"
  alt="Single-store PG16 ChaosHub architecture linking AG-UI 1.0/1.1 SSE leases, PGMQ fair-tenant queues with RLS, A2A v1.0.1 signed cards, DiskANN with HNSW fallback, and FinOps redaction"
  width="960"
  height="420"
  decoding="async"
  className="ce-diagram-light"
/>
<img
  src="/img/chaos/chq-single-store-pg16-dark.svg"
  alt="Single-store PG16 ChaosHub architecture linking AG-UI 1.0/1.1 SSE leases, PGMQ fair-tenant queues with RLS, A2A v1.0.1 signed cards, DiskANN with HNSW fallback, and FinOps redaction"
  width="960"
  height="420"
  decoding="async"
  className="ce-diagram-dark"
/>

## Four single-store PG16 planes

| Plane / Migration | Upstream Protocol Basis | Hardened Invariant |
| :--- | :--- | :--- |
| **AG-UI 1.0 / 1.1 streaming & interrupts** (`021_agui_interrupt_leases.sql`) | `ag-ui-protocol/ag-ui` (`MIT`) — 31 typed SSE wire events and 8-rule interrupt/resume state machine | Hardened SSE codec closing 6 2026 SDK CVEs (`CVE-2026-92362`, `CVE-2026-92363`, `CVE-2026-92184`, `CVE-2026-120233`, `CVE-2026-120236`, `CVE-2026-120237`) |
| **Durable fair-tenant queues** (`022_pgmq_fair_tenant_queues.sql`) | `pgmq >= v1.13.2` + Hatchet fairness (`MIT`) | `FOR UPDATE SKIP LOCKED` visibility timeouts, `<queue>_dlq` archival, pinned `search_path` + `pg_monitor` payload revocation, `GROUP_ROUND_ROBIN` concurrency, and PG16 RLS closing `CVE-2026-54746`, `CVE-2026-88978`, `CVE-2026-61681` |
| **A2A v1.0.1 federation** (`023_a2a_federation_diskann.sql`) | `a2aproject/A2A` `v1.0.1` (`Apache-2.0`) | `/.well-known/agent-card.json` with `supportedInterfaces[]`, JCS RFC 8785 + JWS RFC 7515 `signatures[]`, unified `Part` (`kind` removed), `TASK_STATE_*` enums, `pkceRequired: true` OAuth2, and mTLS |
| **Filtered vector & FinOps** (`023_a2a_federation_diskann.sql`) | `pgvectorscale >= 0.9.1` + `pgvector 0.8.7` + `OpenInference` | SBQ `StreamingDiskANN` (`SMALLINT[]` filtered labels, `CVE-2026-116489` schema lock) with automatic managed-cloud `pgvector` HNSW `iterative_scan` fallback and redacted `gen_ai.*` circuit breakers |

## Supply-chain and security boundaries

- **Zero-pickle persistence:** Only strict JSONB payloads are stored (`CE-SC12` rejects `pickle` deserializers and `AGPL-3.0`/`ELv2`/`ee/` observability traps).
- **Mandatory PG16 RLS:** Every tenant queue, interrupt lease, and vector partition enforces row-level security with pinned `search_path` inside `SECURITY DEFINER` routines.
- **Portable managed-cloud fallback:** Environments without `pgvectorscale` fall back cleanly to `pgvector` HNSW `iterative_scan` without changing caller SQL contracts.

## Verify locally

```bash
# Run Wave DOC-W6 PG16 guide, worker, and SVG checks
node --test tests/wave-doc-w6-contracts.test.mjs
```

## Related

- [PG16 durable agent workflows](/chaos/guides/postgres-durable-agent-workflows)
- [ChaosHub AG-UI streaming](/chaos/guides/chaoshub-agui-streaming)
- [Event-sourced agents and stuck detection](/chaos/guides/event-sourced-agents-and-stuck-detection)
- [Multi-agent state lineage](/chaos/guides/multi-agent-state-lineage)
