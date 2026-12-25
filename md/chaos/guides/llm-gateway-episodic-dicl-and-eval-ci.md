# Self-hosted PG16 LLM gateway, episodic DICL, and eval-driven CI

Reference for PostgreSQL 16 (<100 RPS) episodic UUIDv7 inference and demonstration feedback, tenant-scoped DICL, include_content=false OTel privacy, CVE-2026-54457 hardening, content-addressed eval caching, CE_EVAL_SAFE_MODE, and exit 100 vs 1 CI gating.

Canonical HTML: https://docs.automatest.org/chaos/guides/llm-gateway-episodic-dicl-and-eval-ci
Hub Index: https://docs.automatest.org/llms.txt

The `[TZP-*]` control plane runs episodic inference tracking, tenant-scoped Dynamic In-Context Learning (DICL), privacy-first OTel export, and content-addressed eval-driven CI directly on **PostgreSQL 16** inside **ChaosHub** (`migrations/015_episodic_dicl_eval_cache_and_bench_verdicts.sql`) and **ChaosEngine** (`evals/eval_cache.py`, `evals/eval_loader.py`) with zero ClickHouse sidecars and zero hosted SaaS gateways (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/tzp-pg16-dicl-eval-ci-light.svg"
    alt="PG16 Episodic Feedback, Tenant-Scoped DICL, CVE-2026-54457 Hardening, and Content-Addressed Eval CI (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/tzp-pg16-dicl-eval-ci-dark.svg"
    alt="PG16 Episodic Feedback, Tenant-Scoped DICL, CVE-2026-54457 Hardening, and Content-Addressed Eval CI (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. PG16 (`< 100 RPS`) vs. ClickHouse sizing and episodic DICL

Under `100` requests per second, operating a dedicated ClickHouse analytics cluster duplicates backup, RBAC, and tenant isolation complexity already solved by PostgreSQL 16 with `FORCE ROW LEVEL SECURITY` scoped by `app.org_id`.

| Sizing Dimension | Single-Store PG16 (`ChaosHub` migration `015`) | Separate ClickHouse Cluster |
| :--- | :--- | :--- |
| Target throughput | `< 100 RPS` org gateways and CI fleets | High-volume (`> 500 RPS`) multi-billion-row telemetry |
| Tenant isolation | Native `FORCE ROW LEVEL SECURITY` (`org_id = current_setting('app.org_id')`) | Application-enforced tenant filters |
| Episodic lineage | Composite PK `(org_id, inference_id)` + UUIDv7 `episode_id` | Separate cross-store join against control-plane auth |
| Operational footprint | Reuses existing `CHAOSHUB_DB_POOL_MAX=12` pool and `015` up/down migrations | Additional stateful cluster, Zookeeper/Keeper, and replication ops |

Live FastAPI endpoints in `MohabMohie/chaos-hub` (`chaoshub/api/batch_a.py`):

- **`POST /api/v1/episodic/inferences` (`episodic_inferences`):** Records UUIDv7 `inference_id`, `episode_id`, `model_id`, token counters (`>= 0`), and `include_content = FALSE` (cross-org reuse of the same `inference_id` stays isolated by `(org_id, inference_id)`).
- **`POST /api/v1/episodic/feedback` (`episodic_feedback_events`):** Attaches typed feedback (`feedback_type IN ('boolean', 'float', 'comment', 'demonstration')`) to an org-owned inference. When `feedback_type == "demonstration"`, ChaosHub promotes a secret-scrubbed exemplar into `dicl_examples` (`input_summary <= 1024` chars).
- **`GET /api/v1/episodic/dicl?task_key=<key>` (`dicl_examples`):** Retrieves tenant-scoped scrubbed demonstrations for few-shot prompt injection without leaking cross-tenant context.

## 2. Privacy-first OTel (`include_content=false`) and `CVE-2026-54457` hardening

:::danger Do not deploy archived `tensorzero/tensorzero` binaries or hosted Promptfoo Cloud
Use sovereign self-hosted **ChaosHub** + **ChaosEngine** modules directly. Never expose unauthenticated `/internal/*` override routes or export raw prompt/completion bodies to third-party OTel collectors by default.
:::

- **Bounded async telemetry queue (`BoundedTelemetryWriter`):** In `chaoshub/services/batch_a_governance.py`, `BoundedTelemetryWriter(capacity=..., include_content=False)` drops overflow records deterministically rather than exhausting RAM, and `_strip_content_keys()` strips prompt/completion bodies whenever `include_content` is `false` (enforced as the control-plane default on `episodic_inferences`).
- **Config-override SSRF firewall (`CVE-2026-54457`):** `assert_no_internal_path_override()` recursively inspects request payloads and raises `BatchAGovernanceError("internal_path_override_forbidden")` if any caller supplies `storage_path` or internal endpoint override keys targeting `/internal/*`.

## 3. Zero-cost content-addressed eval cache and `CE_EVAL_SAFE_MODE`

Running agent evaluations on every pull request burns LLM budget unless identical inputs reuse verified outputs:

- **Local shard cache (`chaos-engine/evals/eval_cache.py`):** `cache_key(payload)` computes a canonical sorted-JSON SHA-256 hex digest; `run_cached(cache_dir, payload, provider)` returns `(cached_result, 0)` on hits with zero provider calls. Use per-shard directories with a 14-day TTL and never cache empty responses or provider errors.
- **Shared team eval cache (`PUT /api/v1/evals/cache` and `GET /api/v1/evals/cache/{cache_key}`, PG16 `eval_cache_entries`):** Rejects `status_code == 0` (`HTTP 422`), rejects response envelopes containing `"error"` (`HTTP 422`), and rejects silent cache mutation with `HTTP 409` on key collision.
- **Static YAML safety (`chaos-engine/evals/eval_loader.py`):** Setting `CE_EVAL_SAFE_MODE=1` causes `load_eval_doc()` to reject inline `javascript:`, `python:`, `ruby:`, `!!python`, `eval(`, `exec(`, `derivedMetrics` longer than `1024` chars, and `derivedMetrics` `call:` nodes.
- **Non-invertible `not-` assertions and exit `100` vs. `1`:** `invert_assertion(name, result, error=True)` always returns `"error"` instead of flipping a verifier crash into a false `"pass"`. `exit_code()` separates CI failures deterministically: `100` for assertion regressions, `1` for verifier/infrastructure errors, and `0` on pass.

```python
import tempfile
from pathlib import Path
from evals.eval_cache import run_cached
from evals.eval_loader import exit_code, invert_assertion, load_eval_doc

assert invert_assertion("not-contains", "fail", error=True) == "error"
assert exit_code(assertion_failed=True, verifier_error=False) == 100
assert exit_code(assertion_failed=False, verifier_error=True) == 1

with tempfile.TemporaryDirectory() as td:
    first, calls1 = run_cached(Path(td), {"suite": "smoke", "q": 1}, lambda p: {"ok": True})
    second, calls2 = run_cached(Path(td), {"suite": "smoke", "q": 1}, lambda p: {"ok": True})
    assert calls1 == 1 and calls2 == 0 and first == second
```

## 4. Statistical gating, Heal-CI RSS/VRAM breakers, and OWASP `ASI01–ASI10`

- **Heal-CI memory/VRAM verdict gate (`POST /api/v1/heal-ci/receipts`, PG16 `heal_ci_bench_verdicts`):** Enforces finite non-negative RSS/VRAM checks (`base_peak_rss_mib`, `cand_peak_rss_mib`, `peak_vram_mib`), blocks `MEM_OVER_LIMIT` (including `base_peak_rss_mib == 0` with positive candidate RSS), `INCONCLUSIVE`, and `ORACLE_INSENSITIVE` verdicts, and verifies `assertion_weakening_ok` as a strict boolean.
- **Variant gating (`mean ± margin (n=N)`):** Compare prompt or model variants across repeated trials and promote only when the candidate's lower confidence bound clears the baseline without violating token/RSS/VRAM caps.
- **Offline OWASP Agentic (`ASI01–ASI10`) self-audits:** Combine static workflow audits (`POST /api/v1/security/audit-workflows`), secret/path firewalls (`_secret_sandbox_guard.py`), and bounded eval suites offline. The full 30-scenario cross-surface benchmark suite (`AutomatestBench`) remains tracked in open epic [AutomatestHQ/shaft#8511](https://github.com/AutomatestHQ/shaft/issues/8511).

```bash
# Wire exit 100 (assertion regression) vs exit 1 (verifier infra error) in CI
CE_EVAL_SAFE_MODE=1 python3 -c '
from evals.eval_loader import exit_code
raise SystemExit(exit_code(assertion_failed=False, verifier_error=False))
'
```

## Related

- [Local 7B-32B models, Architect-Editor isolation, and signed sub-recipes](/chaos/guides/local-models-and-subrecipes)
- [PG16 JSONB durable agent workflows and typed state graphs](/chaos/guides/postgres-durable-agent-workflows)
- [OpenAI Codex, Gemini CLI, sandbox carveouts, and safe CI triage](/chaos/guides/codex-gemini-cli-and-ci-triage)
- [ChaosHub On-Prem v1.4 AG-UI 1.0 streaming guide](/chaos/guides/chaoshub-agui-streaming)
