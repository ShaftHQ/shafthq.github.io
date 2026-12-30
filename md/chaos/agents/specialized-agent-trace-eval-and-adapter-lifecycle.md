# Specialized-Agent Trace Evaluation and Adapter Lifecycle

Clean-room Wave OVM architecture for grounded traces, calibrated decision scoring, and the 8-state adapter promotion lifecycle.

Canonical HTML: https://docs.automatest.org/chaos/agents/specialized-agent-trace-eval-and-adapter-lifecycle
Hub Index: https://docs.automatest.org/llms.txt

# Specialized-Agent Trace Evaluation and Adapter Lifecycle

Wave `OVM` defines a clean-room, zero-telemetry pipeline for converting grounded agent execution traces into group-disjoint evaluation datasets, calibrated decision scores, and gated adapter promotions across the Chaos Engine ecosystem.

## Architecture Diagram

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/agent-trace-eval-adapter-lifecycle-light.svg"
    alt="Six-stage Wave OVM specialized-agent trace evaluation and 8-state adapter lifecycle diagram (Light)"
    width="840"
    height="320"
    loading="eager"
    style={{ aspectRatio: '840 / 320', width: '100%', maxWidth: '840px', height: 'auto' }}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/agent-trace-eval-adapter-lifecycle-dark.svg"
    alt="Six-stage Wave OVM specialized-agent trace evaluation and 8-state adapter lifecycle diagram (Dark)"
    width="840"
    height="320"
    loading="eager"
    style={{ aspectRatio: '840 / 320', width: '100%', maxWidth: '840px', height: 'auto' }}
  />
</figure>

## Six-Stage Pipeline

1. **Trace Capture & 4-Way Provenance**: Every span records one of `user`, `agent`, `environment`, or `harness` provenance, a canonical `capability_id` slug or UUID, and a single non-orphan `run` root.
2. **Scrub & Air-Gapped Ingest**: Secret payloads (PEM keys, API tokens, Bearer credentials, 6-digit OTPs, and long Base64 blobs) are redacted before immutable storage. Symlinks and oversized inputs fail closed.
3. **Immutable Cell & Group-Disjoint Splits**: Content-addressed cells lock `source_group_id`, `conversation_id`, or `episode_slug` across `train`, `dev`, `calibration`, and `held_out_final` with zero cross-partition leakage.
4. **Calibrated Decision Evaluation**: Simplex-normalized probabilities report expected value, Shannon entropy, and Brier score. Degraded states (`token_exhausted`, `score_error`, `abstained`, `error`) are tracked explicitly and excluded from paired score deltas.
5. **Local Budget & Hardware Gates**: Training jobs and adapter switches enforce VRAM (`<= 4740 MiB`), thermal (`< 90 C`), single-approval (`MAX_APPROVALS = 1`), and pre-dispatch credit ceilings.
6. **8-State Monotonic Lifecycle**: Adapters advance strictly through `prepared`, `trained`, `reload_verified`, `deployment_ready`, `worker_warm`, `benchmarked`, `active`, and `application_connected`.

## AGPL-3.0 and Telemetry Firewall Matrix

| Upstream Surface | Status | Clean-Room Rule |
| :--- | :--- | :--- |
| `overmind-core/overmind:overbae` | Blocked | Zero copied lines; stdlib-only reimplementation |
| `frontend`, `collector`, `packages` | Blocked | Independent contracts and pure-CSS docs |
| `workshop_runtime`, `agent_runtime`, `sandbox`, `modal_shared` | Blocked | Local air-gapped DAG and VRAM guards |
| `overmind-sdk-posthog-telemetry` | Blocked | `telemetry_enabled=True` fails closed |
| `MIT` / `Apache-2.0` / `BSD` / `ISC` | Allowed | Verified SPDX header and zero external deps |

## Validation Commands

```bash
PYTHONDONTWRITEBYTECODE=1 python3 -B -m unittest -v
javac -Xlint:all,-serial -Werror -d /tmp/ovm_classes src/**/*.java
java -cp /tmp/ovm_classes com.shaft.mcp.evidence.AgentCapabilityTraceAndEvalMatrixOracleTest
java -cp /tmp/ovm_classes io.shafthq.chaosterm.server.ModelLifecycleAndEvalDeltaFrameTest
```

## Related

- [Self-Improving Agent Trajectories, ATQL & Release-Proof Evals](/chaos/agents/self-improving-agent-trajectories-and-evals)
- [Mechanical Done-Gate & Test Integrity Architecture](/chaos/agents/mechanical-done-gate-and-test-integrity)
- [LLM Gateway, Episodic DICL & Eval CI](/chaos/guides/llm-gateway-episodic-dicl-and-eval-ci)
