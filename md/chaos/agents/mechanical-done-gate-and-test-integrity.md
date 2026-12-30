# Mechanical Done-Gate and Test Integrity

Zero-LLM verification across base-commit immutable policy, move-safe test body hashing, a 6-tier assertion-strength lattice, oracle-literal leak detection, offline-fail-closed dependency slopsquatting gates, ephemeral worktree triage, and local CAS receipts.

Canonical HTML: https://docs.automatest.org/chaos/agents/mechanical-done-gate-and-test-integrity
Hub Index: https://docs.automatest.org/llms.txt

# Mechanical Done-Gate and Test Integrity

Coding agents often report green checks after deleting failing tests, adding skip markers, weakening assertions, or returning hardcoded fixture constants. Wave `SKY` replaces narrative self-reporting with a zero-LLM mechanical Done-Gate enforced across all 10 Chaos, SHAFT, Automatest, and One More Game repositories.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/mechanical-done-gate-pipeline-light.svg"
    alt="Mechanical Done-Gate and Test Integrity Pipeline (Light theme)"
    width="840"
    height="320"
    className="caliber-only-light"
    style={{ aspectRatio: '840 / 320', width: '100%', height: 'auto' }}
  />
  <img
    src="/img/chaos/mechanical-done-gate-pipeline-dark.svg"
    alt="Mechanical Done-Gate and Test Integrity Pipeline (Dark theme)"
    width="840"
    height="320"
    className="caliber-only-dark"
    style={{ aspectRatio: '840 / 320', width: '100%', height: 'auto' }}
  />
</figure>

## Seven mechanical guarantees

1. **Base-Commit Immutable Policy**: Policy thresholds, brand invariants, and security rules are loaded strictly from the merge base commit. Changes inside the head branch cannot weaken its own acceptance criteria.
2. **Move-Safe Test Body Hashing**: Every test function is parsed to an AST, stripped of line numbers and comments, and fingerprinted with SHA-256. Renaming or moving a test file passes cleanly when the normalized body hash survives; deleting the test body fails the gate.
3. **6-Tier Assertion-Strength Partial-Order Lattice**: Assertions are ranked from strongest to weakest: `exact` (`==`, `assertEqual`, `assertEquals`, tier 6) > `membership` (`in`, `assertIn`, tier 5) > `inequality` (`> 0`, `>=`, tier 4) > `type_check` (`isinstance`, tier 3) > `non_null` (`is not None`, `assertNotNull`, tier 2) > `truthy` (bare `assert x`, tier 1). Downgrading a test's maximum tier between base and head fails immediately.
4. **Oracle-Literal Leak Detection**: Constant literals asserted with equality inside starter or base tests are indexed and cross-checked against single-return stub implementations so hardcoded fixture answers are rejected.
5. **Offline-Fail-Closed Dependency Slopsquatting Gate**: Dependency manifests require exact `==` version pins and are checked locally (offline, fail-closed) against a curated package allowlist using edit-distance heuristics to catch typosquatted and slopsquatted names.
6. **Ephemeral Worktree Pre-Existing Failure Triage**: When a test fails at `HEAD`, the gate replays it inside a clean, ephemeral base-commit worktree to distinguish pre-existing baseline failures from newly introduced regressions.
7. **Zero-SaaS Local CAS Receipts**: Every verdict produces a content-addressed SHA-256 JSON receipt containing base/head SHAs, check codes, and test digests with zero external SaaS uploads or API keys.

## Ten-repository ecosystem coverage

| Slot | Repository | Focus |
| --- | --- | --- |
| `01/10` | `AutomatestHQ/chaos-engine` | Core Done-Gate orchestrator and policy loader |
| `02/10` | `AutomatestHQ/chaos-cut` | Studio render, loudness, and caption integrity gates |
| `03/10` | `AutomatestHQ/chaos-control` | Offline Queue Bus and device execution receipts |
| `04/10` | `AutomatestHQ/shaft` | JDK assertion-lattice and regression triage gate |
| `05/10` | `AutomatestHQ/chaos-terminal` | Mobile HUD verdict projection and receipt viewer |
| `06/10` | `AutomatestHQ/automatest-brain` | Caliber v2.1 course exercise anti-cheat overlay |
| `07/10` | `AutomatestHQ/omg-brain` | `@OMG-OneMoreGame` Formula v9.3 brand invariant guard |
| `08/10` | `Chaos Hub` (private control plane) | Zero-SaaS local CAS receipts and AG-UI 1.0 PR verdict ledger |
| `09/10` | `AutomatestHQ/chaos-vr` | VR stereo/comfort regression and W8 shader safety tamper guard |
| `10/10` | `ShaftHQ/shafthq.github.io` | Architecture documentation and dual-theme diagrams |

## Clean-room verification contract

- All patterns are clean-room implementations (`0` copied lines) using zero-dependency standard libraries.
- Diagrams ship as zero-CLS (`CLS = 0.000`) dual-theme SVGs with `data-geometry="caliber-v1"` and verified WCAG 2.2 AA contrast ratios (`>= 4.5:1` normal text, `>= 3.0:1` UI strokes).

```json
{
  "wave": "SKY",
  "assertionLatticeTiers": 6,
  "offlineDependencyPolicy": "fail-closed",
  "installStage": "PRE_INSTALL",
  "externalSaasEgress": false,
  "receiptStore": "local-cas-sha256"
}
```

## Related

- [Hybrid Deterministic Code Review Pipeline](/chaos/agents/hybrid-deterministic-code-review-pipeline)
- [Self-Improving Agent Trajectories, ATQL & Release-Proof Evals](/chaos/agents/self-improving-agent-trajectories-and-evals)
- [Specialized-Agent Trace Eval & 8-State Adapter Lifecycle](/chaos/agents/specialized-agent-trace-eval-and-adapter-lifecycle)
