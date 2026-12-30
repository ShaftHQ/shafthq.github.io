# Adaptive Residual-Failure Sieve & Portfolio Cascades

Sample-efficient residual-failure sieving, cost-ordered 4-variant strategy portfolios, and two-part causal state witness verification across ChaosEngine, SHAFT, and ChaosControl.

Canonical HTML: https://docs.automatest.org/chaos/agents/adaptive-portfolio-evolution
Hub Index: https://docs.automatest.org/llms.txt

# Adaptive Residual-Failure Sieve & Portfolio Cascades

Large-scale agentic evaluation and UI stabilization loops waste compute re-running the `80%+` of scenarios that already pass, or degrade fast-path latency by tuning a single global configuration to accommodate rare tail failures.

<figure style={{margin: '1.5rem 0'}}>
  <svg
    id="apc-svg"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 780 272"
    width="780"
    height="272"
    role="img"
    aria-labelledby="apc-title apc-desc"
    style={{width: '100%', maxWidth: '780px', height: 'auto', display: 'block'}}
  >
    <title id="apc-title">Adaptive Residual Sieve, 4-Variant Portfolio, and Two-Part Witness Cascade</title>
    <desc id="apc-desc">Three-stage architecture: Residual-Failure Sieve freezing verified witnesses until PROMOTION_GATE, 4-variant cost-ordered portfolio preserving V1 fast path, and two-part causal witness lock.</desc>
    <style>{`
      #apc-svg { color-scheme: light dark; }
      [data-theme="light"] #apc-svg { color-scheme: light; }
      [data-theme="dark"] #apc-svg { color-scheme: dark; }
      #apc-svg text { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
      #apc-svg .apc-bg { fill: light-dark(#FFFFFF, #00335C); stroke: light-dark(#526378, #FFFFFF); stroke-width: 1.5; }
      #apc-svg .apc-col { fill: light-dark(#FFFFFF, #00335C); stroke: light-dark(#00335C, #526378); stroke-width: 1.4; }
      #apc-svg .apc-card { fill: light-dark(#FFFFFF, #526378); stroke: light-dark(#526378, #FFFFFF); stroke-width: 1.25; }
      #apc-svg .apc-accent { fill: #C4162A; stroke: #C4162A; stroke-width: 1.25; }
      #apc-svg .apc-navy { fill: #00335C; stroke: light-dark(#00335C, #FFFFFF); stroke-width: 1.25; }
      #apc-svg .apc-hd { font-size: 13px; font-weight: 700; fill: light-dark(#00335C, #FFFFFF); }
      #apc-svg .apc-sub { font-size: 11px; font-weight: 500; fill: light-dark(#526378, #FFFFFF); }
      #apc-svg .apc-txt { font-size: 11px; font-weight: 600; fill: light-dark(#00335C, #FFFFFF); }
      #apc-svg .apc-inv { font-size: 11px; font-weight: 700; fill: #FFFFFF; }
      #apc-svg .apc-arr { stroke: light-dark(#C4162A, #FFFFFF); stroke-width: 2; fill: none; stroke-linecap: round; }
      @media (prefers-reduced-motion: reduce) { #apc-svg * { animation: none !important; transition: none !important; } }
    `}</style>
    <rect className="apc-bg" x="2" y="2" width="776" height="268" rx="12" />
    <rect className="apc-col" x="19" y="22" width="234" height="228" rx="10" />
    <text className="apc-hd" x="33" y="48">1. Residual-Failure Sieve</text>
    <text className="apc-sub" x="33" y="68">Gen 1: 80 frozen, 20 active</text>
    <rect className="apc-card" x="33" y="82" width="206" height="34" rx="7" />
    <text className="apc-txt" x="45" y="103">Frozen witness SHA-256 bank</text>
    <rect className="apc-card" x="33" y="126" width="206" height="34" rx="7" />
    <text className="apc-txt" x="45" y="147">Active tail: N0 -&gt; N1 -&gt; N2</text>
    <rect className="apc-accent" x="33" y="170" width="206" height="34" rx="7" />
    <text className="apc-inv" x="45" y="191">PROMOTION_GATE: full 100%</text>
    <text className="apc-sub" x="33" y="228">Re-verifies frozen set pre-merge</text>
    <path className="apc-arr" d="M253 136 H271 M265 130 L271 136 L265 142" />
    <rect className="apc-col" x="273" y="22" width="234" height="228" rx="10" />
    <text className="apc-hd" x="287" y="48">2. Ordered Portfolio (K &lt;= 4)</text>
    <text className="apc-sub" x="287" y="68">Ascending cost order</text>
    <rect className="apc-card" x="287" y="82" width="206" height="34" rx="7" />
    <text className="apc-txt" x="299" y="103">V1: Fast DOM / A11y (0 MiB)</text>
    <rect className="apc-card" x="287" y="126" width="206" height="34" rx="7" />
    <text className="apc-txt" x="299" y="147">V2: Climbing quiescence</text>
    <rect className="apc-card" x="287" y="170" width="206" height="34" rx="7" />
    <text className="apc-txt" x="299" y="191">V3-V4: OculiX / SubTransition</text>
    <text className="apc-sub" x="287" y="228">Fast V1 path never overwritten</text>
    <path className="apc-arr" d="M507 136 H525 M519 130 L525 136 L519 142" />
    <rect className="apc-col" x="527" y="22" width="234" height="228" rx="10" />
    <text className="apc-hd" x="541" y="48">3. Two-Part Witness Lock</text>
    <text className="apc-sub" x="541" y="68">Fail-closed verification</text>
    <rect className="apc-card" x="541" y="82" width="206" height="34" rx="7" />
    <text className="apc-txt" x="553" y="103">Stage 1-2: Finite + EVOLVE</text>
    <rect className="apc-navy" x="541" y="126" width="206" height="78" rx="7" />
    <text className="apc-inv" x="553" y="150">Stage 3: Target Invariant OK</text>
    <text className="apc-inv" x="553" y="170">+ pre_hash != post_hash</text>
    <text className="apc-inv" x="553" y="190">Blocks false-green no-ops</text>
    <text className="apc-sub" x="541" y="228">0600 JSON, ANSI/secret scrubbed</text>
  </svg>
</figure>

## Cross-Repository Architecture

| Surface | Module / Package | Primary Primitives | Hard Guardrail |
| :--- | :--- | :--- | :--- |
| **Chaos Engine** | `harness/runtime/adaptive_portfolio.py` | `AdaptiveResidualSieve`, `WorkflowPortfolio`, `PortfolioVariant`, `CascadeStageEvaluator`, `EvaluationArtifacts` | `+0 B` L1 (`7,086 B`), `0600` JSON (`0` `pickle`/`exec`), `# EVOLVE-BLOCK` skeleton lock |
| **SHAFT** *(tracked in `AutomatestHQ/shaft#8617`, pending PR merge)* | `com.shaft.heal.portfolio` (`shaft-heal`) | `AdaptiveResidualSieve`, `CoarseToFineTransitionCascade`, `StrategyVariant`, `SubTransition` | `+0` Maven runtime deps, composes `OracleLockWitnessVerifier` (`MAX_PORTFOLIO_VARIANTS = 4`) |
| **Chaos Control** | `core/adaptive_cascade.py` & `core/learning_engine.py` | `OrderedRecoveryPortfolio`, `ResidualIntentSieve`, `CoarseToFineStageCascade`, `RecoveryVariant` | `MAX_APPROVALS = 1`, `0` mid-run prompts, `0 MiB` Stage-1 A11y (`<= 4,740 MiB` VRAM cap) |

## Three Core Mechanisms

1. **Adaptive Residual-Failure Sieve (`STATIC_FULL` -> `ADAPTIVE_RESIDUAL` -> `PROMOTION_GATE`):**
   - Freezes oracle-validated scenario or screen-intent IDs into an immutable `witness_set_sha256` bank during inner iterations so each generation evaluates only the shrinking unresolved tail (`N_0 -> N_1 -> N_2`).
   - Before any portfolio or patch promotes to `main`, `PROMOTION_GATE` re-verifies 100% of frozen witnesses alongside the resolved tail so regressions immediately unfreeze and block promotion.
2. **Cost-Ordered 4-Variant Strategy Portfolios (`MAX_PORTFOLIO_VARIANTS = 4`):**
   - Rather than overwriting a fast primary strategy when one edge-case screen requires heavier synchronization or visual matching, up to four variants `[V_1 -> V_2 -> V_3 -> V_4]` execute in ascending cost order, advancing to `V_{i+1}` strictly when `V_i` fails post-condition verification.
3. **Coarse-to-Fine 3-Stage Convergence & Two-Part Saddle/Causal Oracle:**
   - **Stage 1 (Coarse Contract / Fast DOM-A11y):** Rejects `NaN`/`Infinity` metrics, verifies `# EVOLVE-BLOCK-START` .. `# EVOLVE-BLOCK-END` containment and `IMMUTABLE_ORACLE_PREFIXES` digests, and probes zero-VRAM DOM/A11y state (`STAGE_1_COARSE_DOM_AX`).
   - **Stage 2 (Climbing Quiescence / Saddle Refinement):** Applies bounded layout quiescence (`STAGE_2_CLIMBING_QUIESCENCE`) or `OculiX` anchor refinement only on surviving candidates.
   - **Stage 3 (Two-Part Witness Lock):** Requires **both** the target post-condition invariant (`OracleLockWitnessVerifier` / `STAGE_3_SADDLE_IRC_LOCK`) **and** forward causal state progression (`pre_state_hash != post_state_hash`), preventing false-green no-op passes. Stalled multi-step transitions split cleanly at intermediate modal/SSO minima (`ReplanDecision.STRUCTURAL_SPLIT` / `CoarseToFineTransitionCascade.splitAtIntermediateMinimum`).

## Verification & CLI Usage

Run the built-in self-verification check in **Chaos Engine** to confirm sieve witness freezing, `PROMOTION_GATE` full replay, 4-variant fallback ordering, and secret/ANSI scrubbing:

```bash
python3 harness/runtime/adaptive_portfolio.py --verify-self --json
```

In **SHAFT** (`com.shaft.heal.portfolio`, tracked in `AutomatestHQ/shaft#8617` pending merge), partition each generation through `AdaptiveResidualSieve.EvalMode` before promoting a healed locator or transition cascade:

```java
// Tracked in AutomatestHQ/shaft#8617 (pending PR merge)
var mode = isPromotion ? AdaptiveResidualSieve.EvalMode.PROMOTION_GATE
                       : AdaptiveResidualSieve.EvalMode.ADAPTIVE_RESIDUAL;
```

## When to Choose Adaptive Mode vs. Static Full Mode

- Use **`ADAPTIVE_RESIDUAL`** when baseline pass rate exceeds `50%`, evaluation steps launch real browsers, mobile `VirtualDisplay` sessions, or multi-second toolchains, and final promotion is gated by `PROMOTION_GATE`.
- Keep **`STATIC_FULL`** when total suite runtime is under `2 seconds` or when optimizing a single shared scalar objective (such as bundle byte size) where every task shares coupled state.

## Clean-Room Provenance & Security Firewall

- **Clean-Room Inspirations (`0` copied lines):** Meissner, Kuboth & Meisner (*npj Computational Materials* **12**, 298, 2026, `doi:10.1038/s41524-026-02301-9`, `CC-BY-4.0`; Zenodo `10.5281/zenodo.18336672`, `MIT`) and `algorithmicsuperintelligence/openevolve` (`v0.4.1`, `Apache-2.0`).
- **Explicit Security & License Firewalls:**
  - Rejects `openevolve`'s in-process `exec_module`/`exec` evaluator loading, `pickle`/`cloudpickle` checkpoint deserialization, unauthenticated web visualizer, and unfiltered code-comment LLM judge feedback (`EvaluationArtifacts` strips ANSI escapes, credentials, and prompt delimiters via `scrub_artifact_text`).
  - Excludes `transition-state-search/TSAgent` repository code (`NOASSERTION` — missing SPDX license and coupled to proprietary commercial VASP), re-expressing only published academic state-splitting concepts from `arXiv:2605.14154v2`.

## Related

- [Local Inference Compositor, Cost-Law Arbitrator & XKV1 Prefix Guards](/chaos/agents/local-inference-compositor)
- [Skill Forge lifecycle and chaos:// overlays](/chaos/agents/skill-forge-and-overlays)
- [Host configuration details](/chaos/agents/host-configs)
