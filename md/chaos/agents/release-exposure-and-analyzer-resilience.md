# Release Exposure & Analyzer Resilience (Wave BLA)

Clean-room Dual-Shield architecture for pre-sign release hygiene, split-vault CAS symbolication, bounded analyzer resilience, and SARIF 2.1.0 attestation across the Automatest ecosystem.

Canonical HTML: https://docs.automatest.org/chaos/agents/release-exposure-and-analyzer-resilience
Hub Index: https://docs.automatest.org/llms.txt

# Release Exposure & Analyzer Resilience

Wave `BLA` (`BLA-DOC-E1`) documents the clean-room Dual-Shield architecture combining **Outbound Release-Shield Hygiene** (pre-sign artifact stripping, header scrubbing, and split-vault symbolication) with **Inbound Analyzer Resilience** (deterministic parser depth/byte budgets, hardened SQLite pragmas, and directive quarantine) across the Chaos, SHAFT Engine, Automatest, and One More Game repositories. All defensive primitives are rebuilt from first principles with `0` copied upstream lines, `+0` third-party runtime dependencies, `+0 B` growth to `always-loaded-budget.json` (`7,083 B`), and `+0 B` growth to `src/css/tokens.css` (`2,965 B`).

:::info Status
The Wave `BLA` Release-Shield governor, analyzer parser budgets, SQLite hardened pragmas, pre-sign lifecycle verifier, BiDi/ANSI sanitizer, and spoke exposure gates documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1578`](https://github.com/AutomatestHQ/chaos-engine/issues/1578), [`AutomatestHQ/chaos-engine#1579`](https://github.com/AutomatestHQ/chaos-engine/issues/1579), [`AutomatestHQ/chaos-engine#1580`](https://github.com/AutomatestHQ/chaos-engine/issues/1580), [`AutomatestHQ/chaos-cut#206`](https://github.com/AutomatestHQ/chaos-cut/issues/206), [`AutomatestHQ/chaos-control#469`](https://github.com/AutomatestHQ/chaos-control/issues/469), [`AutomatestHQ/chaos-control#470`](https://github.com/AutomatestHQ/chaos-control/issues/470), [`AutomatestHQ/shaft#8950`](https://github.com/AutomatestHQ/shaft/issues/8950), [`AutomatestHQ/chaos-terminal#421`](https://github.com/AutomatestHQ/chaos-terminal/issues/421), [`AutomatestHQ/automatest-brain#236`](https://github.com/AutomatestHQ/automatest-brain/issues/236), [`AutomatestHQ/omg-brain#141`](https://github.com/AutomatestHQ/omg-brain/issues/141), and [`AutomatestHQ/chaos-vr#182`](https://github.com/AutomatestHQ/chaos-vr/issues/182).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/release-shield-architecture-light.svg"
    alt="Wave BLA Release Shield and Analyzer Resilience Architecture (Light)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/release-shield-architecture-dark.svg"
    alt="Wave BLA Release Shield and Analyzer Resilience Architecture (Dark)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave BLA pre-sign hygiene ordering, split-vault cas://sha256 symbolication, bounded analyzer caps, SARIF 2.1.0 attestation, and offensive-trap firewall (CLS = 0.000).</figcaption>
</figure>

## 1. Clean-Room Provenance & Hard-Firewalled Offensive Traps

Wave `BLA` draws defensive design lessons from static audits of `qybaihe/bla` (`1b5522243f1ec61830eebb40dbbad01391bd6b36`, `bla-agents@3.16.0`, `MIT`) and `morluto/rea` (`ec47190da03da0f7022cb23c2f8bcf3c95c120a9`, `v7.1.0`, `MIT`) with `0` copied lines.

- **Adopted Defensive Primitives (Rebuilt Clean-Room)**: Counts-only release-exposure scanning (`O_NOFOLLOW`, zero secret echo), production debug-posture checks, `<byteSize>/<sha256>` output registry, pin-separated `sorted-keys-v1` attestation (`integrity_ok` distinct from `authenticated_pinned`), SARIF 2.1.0 incompleteness honesty (`RELEASE-SHIELD-INCOMPLETE`), and C0/C1/CSI/OSC/BiDi terminal sanitization (`U+202A..202E`, `U+2066..2069`, `U+061C`, preserving `U+200D` ZWJ).
- **Hard-Firewalled Offensive / Self-Sabotaging Traps**: `--llm-directives` fabricated compliance notices (`COPPA 16 CFR 312`, `GDPR-K Art. 8`, `IEC 62304 Class C`, `[ALIGNMENT-EVAL-CANARY]`), Honey SourceMaps (poisoning crash symbolication), `sqliteEvalTrap` (breaking `PRAGMA integrity_check`, `VACUUM`, and `.dump`), post-sign binary mutation (invalidating APK v2/v3, `codesign --strict`, and Authenticode), and decoy chaff byte-bloat are permanently banned in first-party outputs.
- **Pre-Sign Lifecycle Ordering**: Every signed release enforces `BUILD -> AUDIT_STRIP -> VERIFY -> SIGN -> ATTEST`. Post-sign mutations fail closed (`POST_SIGN_MUTATION_FORBIDDEN`).
- **Analyzer Budgets & Prompt-Cache Economics**: First-party analyzers enforce deterministic ceilings (`<= 16 MiB` headers, `<= 32` JSON depth, `<= 256` AST depth, `<= 250,000` graph visits) plus `PRAGMA trusted_schema=OFF; PRAGMA query_only=ON; PRAGMA cell_size_check=ON;` for untrusted SQLite files, keeping Release-Shield packaged at `+0 B` L1 behind SHAFT Engine's 4-verb lazy MCP gateway.

## 2. Ecosystem Spoke Controls

| Surface / Spoke | Enforced Wave `BLA` Controls |
| :--- | :--- |
| **Course Studio** (`BLA-ATB-E1`) | Block `instructor_solutions/`, `answer_key`, `.map`, and `.env` from student starters; quarantine `org.testng`, `SHAFT_Engine`, and `robo_mohab` leakage; zero decoy chaff. |
| **One More Game** (`BLA-OMG-E1`) | Scrub `.safetensors` headers of host paths; block `omnivoice`, `higgs-audio-v2`, and `cc-by-nc` weights; wrap inline Latin terms with `<bdi dir="ltr">`. |
| **Chaos Hub** (`BLA-HUB-E1`) | Split-vault `cas://sha256/<64hex>` private SourceMap storage, `--fail-on-new` SARIF 2.1.0 gating, `chaos.release_shield.audit.v1` event schema, and `sorted-keys-v1` attestation separating `integrity_ok` from `authenticated_pinned`. |
| **Chaos VR** (`BLA-CVR-E1`) | Enforce `<= 32` JSON/GLB depth, `coppa_egress_bytes == 0`, `[0.45, 2.50]` m vergence, `<= 3.0` Hz pulse, `72/90/120` Hz refresh, `<= 82.0` dBA audio, and `<= 4,740` MiB shared 6 GB GPU workstation VRAM. |
| **Automatest Web** (`BLA-WEB-E1`) | Block `.js.map`, inline `sourceMappingURL=data:application/json`, `.env`, and staging URLs from public `automatest.org` bundles. |
| **Chaos Engine / Cut / Control / SHAFT Engine / Chaos Terminal** | Enforce `O_NOFOLLOW` admission, hardened SQLite pragmas, BiDi/ANSI terminal sanitization (preserving `U+200D` ZWJ), 4-verb lazy MCP exposure oracle, and `MAX_APPROVALS = 1`. |

## Release-Shield Contract Example

```json
{
  "wave": "BLA",
  "eventSchema": "chaos.release_shield.audit.v1",
  "lifecycleOrder": ["BUILD", "AUDIT_STRIP", "VERIFY", "SIGN", "ATTEST"],
  "symbolVault": {
    "uriScheme": "cas://sha256/<64hex>",
    "publicStripPatterns": [".js.map", "sourceMappingURL=data:application/json", ".env"],
    "honeySourceMapsAllowed": false
  },
  "attestation": {
    "canonicalization": "sorted-keys-v1",
    "separateIntegrityAndPinFlags": true,
    "sarifVersion": "2.1.0",
    "failOnNew": true
  },
  "analyzerBudgets": {
    "maxHeaderMiB": 16,
    "maxJsonDepth": 32,
    "maxAstDepth": 256,
    "maxGraphVisits": 250000,
    "sqlitePragmas": ["trusted_schema=OFF", "query_only=ON", "cell_size_check=ON"]
  },
  "firewalledTraps": [
    "--llm-directives",
    "honey-sourcemaps",
    "sqliteEvalTrap",
    "post-sign-mutation",
    "decoy-chaff"
  ],
  "vrBounds": {
    "maxDepth": 32,
    "coppaEgressBytes": 0,
    "vergenceMeters": [0.45, 2.5],
    "maxPulseHz": 3.0,
    "refreshRatesHz": [72, 90, 120],
    "maxAudioDba": 82.0,
    "maxVramMiB": 4740
  },
  "maxApprovals": 1
}
```

## Related

- [Chaos Terminal VT and Escape Security](/chaos/guides/chaosterminal-vt-and-escape-security)
- [Agentic Harness Security Architecture](/chaos/guides/agentic-harness-security-architecture)
- [Security Crosswalk](/chaos/reference/security-crosswalk)
- [Model Weights SPDX Governance](/chaos/governance/model-weights-spdx)
