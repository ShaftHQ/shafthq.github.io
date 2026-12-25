# Agent memory architecture, bounded MemFS, and zero-pickle GEPA

Technical guide to bounded Git-backed MemFS blocks, 3-way hybrid temporal retrieval (RRF, MMR, CRAG), zero-pickle GEPA prompt compilation, Co-STORM citation trees, and Stack-3 CVE/SPDX firewalls.

Canonical HTML: https://docs.automatest.org/chaos/guides/agent-memory-and-prompt-compilation
Hub Index: https://docs.automatest.org/llms.txt

The `[DML-*]` architecture unites bounded Git-backed `MemFS` files, three-way hybrid temporal retrieval, zero-pickle `GEPA` prompt optimization, and Co-STORM citation verification across **ChaosEngine**, **ChaosHub**, and **SHAFT** while closing the Stack-3 security and dataset-licensing failure modes (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/dml-memory-memfs-gepa-light.svg"
    alt="Agent Memory Architecture: Bounded MemFS, 3-Way Temporal Fusion and Zero-Pickle GEPA (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/dml-memory-memfs-gepa-dark.svg"
    alt="Agent Memory Architecture: Bounded MemFS, 3-Way Temporal Fusion and Zero-Pickle GEPA (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. Bounded Git-backed MemFS (`memfs_projection.py`)

In `AutomatestHQ/chaos-engine`, `scripts/memory/memfs_projection.py` projects long-lived agent memory into Markdown files with YAML frontmatter (`block_id`, `max_chars`, `sha256`, `valid_from`, `superseded_at`). Both `write_block()` and `sync_block()` enforce the exact same `max_chars` ceiling and SHA-256 digest verification so out-of-band Git edits cannot silently blow past prompt budgets (closing the regression seen in `letta-code #9977`).

```python
from pathlib import Path
from scripts.memory.memfs_projection import sync_block, write_block

block_path = Path("memory/project-invariants.md")
write_block(
    block_path,
    block_id="project-invariants",
    body="Enforce Java 25 LTS and +0 Maven runtime dependencies.\n",
    max_chars=512,
    valid_from="2026-12-22T00:00:00Z",
)
meta = sync_block(block_path)
print(meta["block_id"], meta["sha256"])
```

## 2. Three-way hybrid temporal fusion (RRF, MMR, and CRAG)

In `AutomatestHQ/chaos-engine`, `scripts/memory/hybrid_temporal_retriever.py` classifies each query and blends lexical, graph, and semantic ranks with Reciprocal Rank Fusion (`rrf`), Maximal Marginal Relevance (`mmr_select`, `lam = 0.70`), and Corrective RAG disk verification (`crag_verify_chunks`):

| Query class | Weights (lexical, graph, semantic) | Typical trigger |
| :--- | :---: | :--- |
| `SYMBOL_EXACT` | `(0.55, 0.30, 0.15)` | File paths, `::`, `snake_case`, `camelCase`, extensions |
| `BLAST_RADIUS` | `(0.25, 0.55, 0.20)` | `caller`, `affected`, `impact`, `depends`, `who calls` |
| `CONCEPTUAL_WHY` | `(0.20, 0.30, 0.50)` | Architectural rationale and cross-cutting decisions |

Before returning retrieved code chunks, `crag_verify_chunks()` checks real-path containment (blocking symlinks and `..` traversal) and re-hashes the live file slice on disk so stale chunks are marked `Incorrect` or `Ambiguous`. Non-commercial rerankers (`jina-reranker`) are rejected via `_BLOCKED_RERANKERS`.

In `MohabMohie/chaos-hub`, migration `019_budget_envelopes_temporal_memory_and_local_otel.sql` (plus `020_bitemporal_knowledge_edges.sql`) backs single-pass `ADD`-only temporal memory with strict write receipts (`#7066`), JSON agent snapshots (`agent_snapshots`), and hierarchical Co-STORM citation trees (`costorm_mindmaps`) via `/api/v1/memory/temporal`, `/api/v1/memory/temporal/search`, `/api/v1/memory/agent-snapshots`, and `/api/v1/research/costorm`.

## 3. Why `restrict_pickle=True` still fails four ways (`DSPy #10854`)

:::danger Never rely on restricted unpicklers for cache or prompt artifacts
`CVE-2025-69872` (`GHSA-w8v5-vhqr-4h9v`, CVSS 9.8) showed remote code execution via `diskcache 5.6.3` pickle caches. Upstream `DSPy Issue #10854` demonstrated that setting `restrict_pickle=True` is still bypassed four ways:
1. Reachable `builtins.eval` gadgets exposed through allowlisted `openai.types.*` namespaces.
2. Unchecked pickle deserialization on the SQLite cache-key column.
3. Forged NumPy array headers triggering native `SIGSEGV` crashes.
4. Tampered `filename` fields causing arbitrary local file deletion on cache eviction.
:::

Automatest eliminates the entire class by enforcing **zero-pickle JSON** everywhere:
- `harness/runtime/skill_forge.py` (`gepa_propose`) in `chaos-engine` stores Pareto (`quality`, `privacy`, `cost`) prompt candidates in strict JSON with `0` `diskcache` or `pickle` usage.
- `scripts/security/ce_sc12_supply_chain_lint.py` fails CI on `SC12-DISKCACHE`, `SC12-PICKLE`, `SC12-POSTHOG-HOST`, and `SC12-CC-BY-SA`.

## 4. Stack-3 CVE and dataset-licensing firewall

| Upstream pin | Advisory / issue | Clean-room guard in Automatest |
| :--- | :--- | :--- |
| `stanfordnlp/dspy` (`3.5.1`) | `CVE-2025-69872`, `#10854`, `CVE-2026-72742` (`path.isfile` local file exfiltration in `image.py`/`audio.py`) | Zero-pickle JSON (`harness/runtime/skill_forge.py` `gepa_propose`), `SC12-DISKCACHE`, and strict root-contained path validation |
| `mem0ai/mem0` (`v2.2.1` / `ts-v3.3.1`) | `CVE-2026-116575` (`&`/`=` delimiter collision in `_build_session_scope`), `#3762` (module-import PostHog thread leak) | Structured PG16 tenant columns (`org_id`) + SHAFT `TenantScopeAndCitationValidator.delimiterCollisionPairs()` + `SC12-POSTHOG-HOST` |
| `letta-ai/letta` (`0.16.8`) & `letta-code` (`v0.34.110`) | `CVE-2025-51482` (`/v1/tools/run` RCE), `#9977` (sync limit drop), cloud `/connect` telemetry | Identical `max_chars` on write and sync (`memfs_projection.py`), zero dynamic source execution, zero cloud key upload |
| `stanford-oval/storm` (`v1.1.0`) | `#51` Wikipedia FreshWiki `CC BY-SA` share-alike relicensing trap | `SC12-CC-BY-SA` lint rule blocks unattributed `CC BY-SA` text; `TenantScopeAndCitationValidator.uncitedClaims()` verifies every claim maps to known evidence IDs |

```java
// Pure-Java 25 scope-collision fuzzing & Co-STORM citation check (SHAFT)
var pairs = TenantScopeAndCitationValidator.delimiterCollisionPairs();
var uncited = TenantScopeAndCitationValidator.uncitedClaims(
    Map.of("claim-1", List.of("ev-101")),
    Set.of("ev-101")
); // empty list when every claim resolves to known evidence
```

## Related

- [Multi-agent state lineage and replay fixtures](/chaos/guides/multi-agent-state-lineage)
- [PG16 JSONB durable agent workflows and typed state graphs](/chaos/guides/postgres-durable-agent-workflows)
- [Two-tier docs discovery, 6-host mounts, and ephemeral auth](/chaos/guides/docs-discovery-ephemeral-auth-and-triage)
- [Six-framework security crosswalk](/chaos/reference/security-crosswalk)
