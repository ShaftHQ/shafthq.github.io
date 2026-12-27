# Kid-Safe Game Synthesis and SHAFT Engine Oracles

Architecture guide for baking kid-safe procedural game synthesis, 10-family (11-repo) clean-room provenance, and deterministic SHAFT Engine QA oracles into Chaos Engine.

Canonical HTML: https://docs.automatest.org/chaos/agents/kid-safe-game-synthesis-and-shaft-oracles
Hub Index: https://docs.automatest.org/llms.txt

# Kid-Safe Game Synthesis and SHAFT Engine Oracles

> **Status:** Wave `KGS` runtime contracts on this page are tracked across [`AutomatestHQ/chaos-engine#1355`](https://github.com/AutomatestHQ/chaos-engine/issues/1355) and sibling wave epics.

Wave `KGS` embeds kid-safe procedural game synthesis directly inside **Chaos Engine** (`+0 B` L1 overhead) rather than maintaining a separate standalone game studio product. This preserves a single governance root, a single `MAX_APPROVALS = 1` execution lease, and shared clean-room verification across **Chaos Cut**, **One More Game**, **Automatest**, **Chaos Control**, **SHAFT Engine**, **Chaos Terminal**, and **Chaos Hub**.

![Kid-Safe Game Synthesis Architecture](/img/chaos/kid-safe-game-studio-architecture.svg)

## Why Bake Synthesis into Chaos Engine

- **Single Policy Plane:** Age-band rules, Evidence-Centered Design (ECD) mastery graphs, and COPPA/GDPR-K zero-egress constraints live once in **Chaos Engine**.
- **Zero Duplicate Runtime:** **Chaos Cut** reuses existing procedural asset and trailer pipelines; **Chaos Control** enforces sandboxed `VirtualDisplay` playtesting.
- **Deterministic QA:** **SHAFT Engine** runs pure-JDK 17+ (portal runtime baseline: Java 25) solvability, replay-hash, and WCAG 2.3.1 photosensitive safety oracles with zero third-party Maven dependencies.

## 10-Family (11-Repo) Clean-Room Provenance Matrix

Upstream `KGS` covers 10 technology families across 11 repositories because `JoltPhysics` (native C++) and its companion browser WASM binding `JoltPhysics.js` are tracked separately with distinct memory budgets (`AutomatestHQ/chaos-engine#1355`).

| Family | Upstream Repository | Pinned Version / SHA | License | Firewall / Clean-Room Adoption |
| --- | --- | --- | --- | --- |
| 1 | `WickedEngine` | `v0.72.156 @ accaa68` | MIT | Frame-budget and scene-graph concepts reimplemented cleanly |
| 2 | `Effekseer` | `v1.80.8 @ b570008` | MIT | Bounded particle emitter caps and PSE luminance throttling |
| 3a | `JoltPhysics` | `v5.6.0 @ e77f1755` | MIT | Fixed-timestep (`1/60 s`, `<= 0.050 s` clamp) state-hash replay pattern |
| 3b | `JoltPhysics.js` | `1.1.1 @ cccf9d5` | MIT | Browser WASM heap cap and bounded mobile WebGL2 budget |
| 4 | `Terrain3D` | `v1.1.0-stable` | MIT | Heightfield chunk streaming budgets |
| 5 | `godot_voxel` | `v1.7 @ 5c13111` | MIT | Bounded voxel chunk coordinates for **One More Game** |
| 6 | `material-maker` | `1.8 @ 7d6daae` | MIT (assets CC-BY-SA) | CC-BY-SA example assets firewalled; clean-room procedural graphs only |
| 7 | `recastnavigation` | `v1.6.0 @ 6dc1667` | Zlib | Voxel walkability, head-clearance, and jump-arc A* solvability proof |
| 8 | `ozz-animation` | `0.17.0 @ 744eb9d9` | MIT (FBX SDK proprietary) | Proprietary FBX SDK firewalled; runtime clip blending concepts only |
| 9 | `meshoptimizer` | `v1.3 @ 9e1f07b` | MIT | Triangle/vertex budget caps for kid mobile hardware |
| 10 | `FastNoiseLite` | `v1.1.1 @ 7ccfbc1` | MIT | Deterministic seeded terrain generation |

## Pedagogy: ECD and Cold-Start Leitner / Default-FSRS

Each generated mini-game maps directly to an Evidence-Centered Design (ECD) competency node. New learners start with a cold-start Leitner bucket schedule and default-FSRS retention parameters, adapting challenge spacing locally without transmitting child personally identifiable information (PII).

## Zero-Egress Kid-Safety and Chaos Control Sandboxing

- **COPPA / GDPR-K Boundary:** Playtest builds execute inside **Chaos Control** `VirtualDisplay` sandboxes with outbound network egress blocked by default.
- **Opaque Telemetry Only:** **Chaos Terminal** exchanges bounded `4096 B` `CTKG` binary frames containing only an opaque session slug, mastery count, solvability/PSE bits, FPS/chunk counters, and remaining healthy-session timer seconds.

## Deterministic SHAFT Engine QA Oracles

1. **Level Solvability (`KidGameSolvabilityAndDeterminismOracle.proveLevelSolvable`):** Proves every objective and exit is reachable from spawn under head-clearance, step-up, and jump-arc constraints.
2. **Fixed-Step Replay Determinism:** Runs `1/60 s` ticks with a `<= 0.050 s` spiral-of-death frame clamp and compares per-tick SHA-256 state hashes.
3. **WCAG 2.3.1 & Pre-Reader Motor Gate:** Enforces luminance flash rate `<= 3.0 Hz`, touch target size `>= 56 px`, and target spacing `>= 16 px`.

```json
{
  "wave": "KGS",
  "upstreamFamilies": 10,
  "upstreamRepositories": 11,
  "companionPair": ["jrouwe/JoltPhysics", "jrouwe/JoltPhysics.js"],
  "copiedUpstreamLines": 0,
  "fixedTimestepSeconds": "1/60",
  "frameClampMaxSeconds": 0.05,
  "pseFlashMaxHz": 3.0,
  "ctkgFrameMaxBytes": 4096
}
```

## Related

- [Chaos Engine host configuration details](/chaos/agents/host-configs)
- [Non-root Android 14-16 VirtualDisplay architecture](/chaos/guides/android-offscreen-virtualdisplay-architecture)
- [Chaos Terminal operator guide](/chaos/guides/chaosterminal)
