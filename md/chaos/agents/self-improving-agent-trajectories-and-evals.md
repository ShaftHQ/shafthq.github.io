# Self-Improving Agent Trajectories, ATQL & Release-Proof Evals

Clean-room Wave FAG architecture for ATQL structural span matching, Merkle prefix-cache epoch analysis, offline 10x release-proof evals, and fail-closed sandbox guards.

Canonical HTML: https://docs.automatest.org/chaos/agents/self-improving-agent-trajectories-and-evals
Hub Index: https://docs.automatest.org/llms.txt

Clean-room synthesis of Wave `FAG` (`future-agi` 7-repo audit) across the Automatest ecosystem with `+0` third-party dependencies, `0` copied upstream lines, and fail-closed `LICENSE-EE` / `#1131` / telemetry-off guarantees.

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/future-agi-cleanroom-eval-loop-light.svg"
    alt="Wave FAG clean-room ATQL trajectory and release-proof loop (light theme)"
    width="840"
    height="340"
    loading="eager"
    style={{ width: '100%', height: 'auto', aspectRatio: '840 / 340' }}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/future-agi-cleanroom-eval-loop-dark.svg"
    alt="Wave FAG clean-room ATQL trajectory and release-proof loop (dark theme)"
    width="840"
    height="340"
    loading="eager"
    style={{ width: '100%', height: 'auto', aspectRatio: '840 / 340' }}
  />
</figure>

## Core Primitives

1. **ATQL Structural Span Matcher**: Direct (`->`), eventual (`>>`), and repetition (`{>=k}`) operators over typed `(actor, status)` spans in Python (`chaos-engine`) and pure Java (`shaft-mcp`).
2. **Merkle Prefix-Cache Analyzer**: Turn-by-turn prefix hashing paired with `CE-EPOCH-<8hex>` to localize prompt-cache busts.
3. **Offline Release-Proof (`release-proof.v1`)**: `10x` perturbation gate (`>= 0.95` pass rate) preserving honest `cost_kind="unknown"` whenever provider pricing is absent.
4. **Fail-Closed Sandbox Guard**: Closes `#1131` plain-subprocess fallback and non-loopback `0.0.0.0` binds, enforces default-on privacy masking (`hide_inputs=true`, `pii_redaction=true`), and tracks active-second lease metering (`$0` idle burn during approval waits).
5. **Hybrid `RRF(k=60)` Index & `AG-UI 1.0` SSE**: Reciprocal Rank Fusion over BM25 + Cosine rankings with SHA-256 reconstructive evidence pointers in `chaos-hub`.

## Verification Contract

```json
{
  "wave": "FAG",
  "schema": "release-proof.v1",
  "perturbationRuns": 10,
  "minPassRate": 0.95,
  "rrfK": 60,
  "telemetryEnabled": false,
  "defaultCostKind": "unknown"
}
```

## Related

- [Specialized-Agent Trace Eval & 8-State Adapter Lifecycle](/chaos/agents/specialized-agent-trace-eval-and-adapter-lifecycle)
- [Mechanical Done-Gate & Test Integrity Architecture](/chaos/agents/mechanical-done-gate-and-test-integrity)
- [LLM Gateway, Episodic DICL & Eval CI](/chaos/guides/llm-gateway-episodic-dicl-and-eval-ci)
