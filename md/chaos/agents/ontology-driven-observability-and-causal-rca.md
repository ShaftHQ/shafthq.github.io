# Ontology-driven observability and causal RCA architecture

Clean-room architecture for bi-temporal SHACL-validated observability knowledge graphs, single-prompt as-of-T0 fact bundles, and Laplace-normalized flywheel learning.

Canonical HTML: https://docs.automatest.org/chaos/agents/ontology-driven-observability-and-causal-rca
Hub Index: https://docs.automatest.org/llms.txt

# Ontology-driven observability and causal RCA architecture

> **Status:** Wave `ODO` runtime contracts on this page are **tracked** (not yet live across all spokes) in [`AutomatestHQ/chaos-engine#1337`](https://github.com/AutomatestHQ/chaos-engine/issues/1337) and [`AutomatestHQ/shaft#8683`](https://github.com/AutomatestHQ/shaft/issues/8683).

Wave `ODO` defines a clean-room architecture for turning fragmented telemetry, deployment logs, alerts, and E2E test failures into a typed, bi-temporal knowledge graph across **Chaos Engine**, **SHAFT Engine**, **Chaos Control**, **Chaos Terminal**, **Chaos Cut**, **Automatest**, **One More Game**, and **Chaos Hub** using pure stdlib (`+0` PyPI or Maven deps).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/ontology-driven-observability-architecture-dark.svg"
    alt="Ontology-driven observability and causal RCA architecture (Dark theme)"
    width="840"
    height="310"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    src="/img/chaos/ontology-driven-observability-architecture-light.svg"
    alt="Ontology-driven observability and causal RCA architecture (Light theme)"
    width="840"
    height="310"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## Nine-repository execution ledger

| Seq | Epic ID | Layer | Repository | Tracking Issue | Planned responsibility |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 01 | `[ODO-CE-E1]` | Tier 1 | `AutomatestHQ/chaos-engine` | [`#1337`](https://github.com/AutomatestHQ/chaos-engine/issues/1337) | 14-namespace ontology, SHACL-Lite gate, `TriClock` canary verifier, single-prompt router |
| 02 | `[ODO-SHF-E1]` | Tier 2 | `AutomatestHQ/shaft` | [`#8683`](https://github.com/AutomatestHQ/shaft/issues/8683) | Pure-JDK 17 `obo_dom`/`obo_net` failure exporter and closed-world Evidence-ID check |
| 03 | `[ODO-CTL-E1]` | Tier 2 | `AutomatestHQ/chaos-control` | [`#249`](https://github.com/AutomatestHQ/chaos-control/issues/249) | `IncidentGraphTriageLease` (`MAX_APPROVALS = 1`), `PROPOSED_REMEDIATION_EXECUTION_FORBIDDEN`, PII dual-SHA256 |
| 04 | `[ODO-CT-E1]` | Tier 2 | `AutomatestHQ/chaos-terminal` | [`#235`](https://github.com/AutomatestHQ/chaos-terminal/issues/235) | `<= 48 KiB` mTLS RCA card and `APPROVE` / `REJECT` operator feedback |
| 05 | `[ODO-CUT-E1]` | Tier 2 | `AutomatestHQ/chaos-cut` | [`#85`](https://github.com/AutomatestHQ/chaos-cut/issues/85) | `cut:Stage` render/loudness/VRAM slow-drift telemetry (`6h` MAD window) |
| 06 | `[ODO-ATB-E1]` | Tier 2 | `AutomatestHQ/automatest-brain` | [`#66`](https://github.com/AutomatestHQ/automatest-brain/issues/66) | Pre-registered course eval labs and Holm-Bonferroni grading (**Automatest**) |
| 07 | `[ODO-OMG-E1]` | Tier 2 | `AutomatestHQ/omg-brain` | [`#30`](https://github.com/AutomatestHQ/omg-brain/issues/30) | `omg:GameEntity` catalog and retention-drift signals (**One More Game**) |
| 08 | `[ODO-HUB-E1]` | Tier 2 | `MohabMohie/chaos-hub` | [`#229`](https://github.com/MohabMohie/chaos-hub/issues/229) | AG-UI 1.0 graph projection and operator `RejectedHypothesis` store |
| 09 | `[ODO-DOC-E1]` | Tier 3 | `ShaftHQ/shafthq.github.io` | [`#1460`](https://github.com/ShaftHQ/shafthq.github.io/issues/1460) | Docs portal guide, zero-CLS dual-theme SVGs, and contract test |

## 14-namespace clean-room ontology

The `obo_*` prefixes below match [`AutomatestHQ/shaft#8683`](https://github.com/AutomatestHQ/shaft/issues/8683) and `#1460`. Tier-1 root [`AutomatestHQ/chaos-engine#1337`](https://github.com/AutomatestHQ/chaos-engine/issues/1337) specifies the aligned 14-namespace set (`ops`, `chg`, `inc`, `met`, `log`, `dep`, `cat`, `own`, `hyp`, `evi`, `fly`, `prov`, `sh`, `xsd`); final prefix reconciliation across spokes is tracked.

| Namespace (`shaft#8683`) | Domain |
| :--- | :--- |
| `obo_inc`, `obo_hyp`, `obo_evi` | Incidents, ranked hypotheses, and closed-world Evidence-IDs |
| `obo_chg`, `obo_dep`, `obo_cfg` | Code/config changes and SUT deployments |
| `obo_log`, `obo_met`, `obo_dom`, `obo_net` | Console logs, latency/resource metrics, DOM failures, HTTP/GraphQL errors |
| `obo_cat`, `obo_own` | Bi-temporal entity catalog (`validFromMs..validToMs`) and suite/service ownership |
| `obo_fly`, `obo_sh` | Laplace-normalized flywheel priors and SHACL-Lite shape constraints |

## Five-layer entropy ladder and write-time SHACL-Lite gate

Incoming raw signals pass through a deterministic five-layer enricher ladder before entering the graph. A write-time SHACL-Lite gate rejects missing `evidenceId`, unknown namespaces, missing `TriClock` timestamps, generic `Service`/`unknown` target types (routing shadow or retired targets to `UnregisteredCandidate` quarantine), string-typed confidences (`"0.92"`, `"high"`; finite `Double` in `[0.0, 1.0]` only), fan-out storms exceeding `maxFanOut`, and incompatible ontology SemVer major bumps.

## Bi-temporal `as-of T0`, single-prompt routing, and Laplace flywheel

- **3-clock canary anti-leakage:** Every fact carries monotonic `occurredEpochMs <= ingestedEpochMs <= availableEpochMs`. Queries filter to `availableEpochMs <= t0EpochMs`, and eval runs plant a post-`T0` canary asserting `verifyNoCanaryLeakage(bundle) == true`.
- **Single-prompt routing target:** The upstream `FareedKhan-dev/ontology-driven-observability @ f208f19` ablation (`NOASSERTION`, not yet benchmarked in Chaos) reported a single-prompt `as-of T0` SHACL-validated typed fact bundle (`42%` trigger accuracy at `1x` cost) beating a 6-agent specialist swarm (`33%` at `17x`). Wave `ODO` adopts typed bundles first (escalating only when top-1 vs top-2 posterior margin `< 0.15`), verified by a closed-world Evidence-ID check (`0` unreturned IDs).
- **Dual-horizon MAD scoring and flywheel:** Pairs a `10m` fast deploy/config/DOM/HTTP window with a `6h` slow latency/VRAM/LUFS/retention drift window using `abs(x - median) / max(1.4826 * mad, sigma_floor)`. Operator `APPROVE`/`REJECT` decisions update Laplace-smoothed deploy-base-rate priors while `RejectedHypothesis` records suppress refuted patterns.
- **Clean-room SPDX provenance:** Authored solely from public W3C standards (RDF 1.1, OWL 2, SHACL, SPARQL 1.1, PROV-O). Zero source, Turtle, or SHACL lines are copied from unlicensed (`NOASSERTION`) repositories, and remediation execution fails closed (`PROPOSED_REMEDIATION_EXECUTION_FORBIDDEN`).

```json
{
  "wave": "ODO",
  "status": "tracked",
  "namespaces": 14,
  "triage_lease": "IncidentGraphTriageLease",
  "max_approvals": 1,
  "remediation_policy": "PROPOSED_REMEDIATION_EXECUTION_FORBIDDEN",
  "escalation_margin_lt": 0.15,
  "windows": {"fast": "10m", "slow": "6h"},
  "confidence_type": "finite_double_0_1",
  "canary_check": "verifyNoCanaryLeakage(bundle) == true",
  "mtls_card_max_kib": 48
}
```

## Related

- [Policy AST and bi-temporal memory](/chaos/guides/policy-ast-bitemporal-memory)
- [CodeGraph hybrid intelligence](/chaos/agents/codegraph-hybrid-intelligence)
- [MCPFS living wiki projection](/chaos/agents/mcpfs-living-wiki-projection)
