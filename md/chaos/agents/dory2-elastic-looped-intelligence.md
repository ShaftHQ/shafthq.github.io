# Elastic Looped Intelligence, Last-Loop KV Caching & Self-Speculative Decoding (Wave DRY)

Clean-room architecture distilling Dory2.0-4B elastic latent recurrence, Gated DeltaProduct state budgeting, loop_draft self-speculation, and dynamic depth self-distillation across the Automatest ecosystem.

Canonical HTML: https://docs.automatest.org/chaos/agents/dory2-elastic-looped-intelligence
Hub Index: https://docs.automatest.org/llms.txt

# Elastic Looped Intelligence, Last-Loop KV Caching & Self-Speculative Decoding

Wave `DRY` distills clean-room mathematical and systems primitives from **NVIDIA Nemotron Labs Dory2.0-4B** (`arXiv:2612.47240`, `OpenMDW-1.1`) across the Chaos, SHAFT Engine, Automatest, and One More Game repositories with zero copied upstream source lines, `+0` third-party runtime dependencies, and `+0 B` growth to `always-loaded-budget.json` (`7,083 B`).

:::info Status
The Wave `DRY` elastic loop VRAM governor, CPU-failover caption early-exit gate, workstation loopback fence, JDK 17 speculative oracle, and spatial loop shedder documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1528`](https://github.com/AutomatestHQ/chaos-engine/issues/1528), [`AutomatestHQ/chaos-cut#183`](https://github.com/AutomatestHQ/chaos-cut/issues/183), [`AutomatestHQ/chaos-control#442`](https://github.com/AutomatestHQ/chaos-control/issues/442), [`AutomatestHQ/shaft#8904`](https://github.com/AutomatestHQ/shaft/issues/8904), [`AutomatestHQ/chaos-terminal#388`](https://github.com/AutomatestHQ/chaos-terminal/issues/388), and [`AutomatestHQ/chaos-vr#158`](https://github.com/AutomatestHQ/chaos-vr/issues/158).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/dory2-elastic-loop-architecture-light.svg"
    alt="Wave DRY Elastic Looped Intelligence and Self-Speculative Pipeline (Light)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/dory2-elastic-loop-architecture-dark.svg"
    alt="Wave DRY Elastic Looped Intelligence and Self-Speculative Pipeline (Dark)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave DRY hybrid GDP + NoPE loop recurrence, O(1) last_loop KV invariance, loop_draft self-speculation, and OpenMDW-1.1 clean-room firewall (CLS = 0.000).</figcaption>
</figure>

## 1. Hybrid Recurrence, Last-Loop KV Invariance & Self-Speculation

1. **Elastic Latent Recurrence (`K=1..4`)**: A `14`-layer prelude feeds a `24`-layer recurrent core (`K` loops, effective depth `D52..D124`) gated by an adaptive-delta controller and AdaLN loop conditioning (`c_i`) before a `14`-layer output stack.
2. **`last_loop` O(1) KV Budgeting**: Caching only the final recurrence pass (`6` full-attention slots + `23` Gated DeltaProduct recurrent states) avoids `per_loop` (`3 + 3K` FA) growth and stays inside the `4,740 MiB` shared workstation VRAM cap (`3,418 MiB` nominal footprint) while loop-keyed OECP-1 prefix SHA-256 hashes isolate `K=1..4` prompt caches.
3. **`loop_draft` Self-Speculative Arbitrage**: Drafting with `K=1` (`W=4` lookahead) and verifying with `K=2..4` compresses verbose output tokens by `-34%..-44%`, reaching up to `1.78x` decode speedup (`0.30x-0.88x` cost envelope) while escalating broad world-knowledge prompts to `30B+` tiers.
4. **Runtime & License Firewall**: Enforces `OpenMDW-1.1` opt-in weight tracking, sibling-binary `realpath` confinement on loopback (`127.0.0.1`), `FLA_TILELANG=0` Triton hang guards, and strict JSON `true`/`false`/`null` Jinja tool-call serialization.

## 2. Ecosystem Spoke Contracts

| Spoke | Module | Enforced Clean-Room Invariants |
| :--- | :--- | :--- |
| Chaos Engine | `dory2_elastic_loop_governor.py` | `last_loop` (`6` FA + `23` GDP slots) vs `per_loop` (`3+3K` FA) VRAM budgeter (`<= 4,740 MiB`), loop-aware `Q8_0`/`Q6_K`/`Q5_K` quant floors, `loop_draft` arbitrator, loop-keyed OECP-1 prefix SHA-256, `OpenMDW-1.1` gate |
| Chaos Cut | `dory2_elastic_loop_caption_and_cue_governor.py` | CPU-failover (`0 MiB` VRAM) `K=1` ASR/Bidi `<bdi dir="ltr">` vs `K=2..4` adaptive-delta early-exit refinement, `(540, 960)` `9:16`, `-c:v copy`, `-14.0 LUFS` / `-1.5 dBTP`, `alimiter=level=0` |
| Chaos Control | `dory2_looped_runtime_and_vram_fence.py` | Loopback-only (`127.0.0.1`), `realpath` sibling binary confinement, `FLA_TILELANG=0` Triton `>= 3.7.1` hang guard, `max_loops == 4`, `APP_VERSION="4.0.3"`, `MAX_APPROVALS = 1` |
| SHAFT Engine | `Dory2ElasticLoopAndSpeculativeOracle.java` | Pure JDK 17 (`-Xlint:all -Werror`) `last_loop` invariance, `loop_draft` speedup/acceptance SLA, prefix-cache loop isolation, and strict JSON `true`/`false`/`null` tool-call wire parity |
| Chaos Terminal | `Dory2ElasticLoopHudFrame.java` | Pure JDK 17 `?1049h`-safe Caliber v2.1 4-color HUD strip (`<= 16,384 B`) showing `K=1..4` (`D52..D124`), `loop_draft` acceptance `%`, and `MiB/4740` |
| Automatest Course | `automatest_dory2_depth_distillation_lab_pack.py` | Brand v1.1 `#FFFFFF` white-plate (`>= 1.0h`), `$199.99` Course Studio `K=4 -> 1` compressed JUnit 6 and Pure Selenium hint ladder |
| One More Game | `omg_dory2_elastic_hook_and_lore_distiller.py` | `@OMG-OneMoreGame` Formula v9.3 `K=4 -> 1` `arz` + `<bdi dir="ltr">` cold-open hook distiller, `5` moving `[2.55, 2.85]s` clips, `show_series_subtitle=False` |
| Chaos Hub | `dory2_loop_cas_provenance_and_agui_bridge.py` | Content-addressed `cas://sha256/<64hex>` `OpenMDW-1.1` provenance store, gated dataset quarantine, and AG-UI 1.0 `chaos.inference.dory2_elastic_loop.v1` SSE |
| Chaos VR | `vr_dory2_frame_coupled_loop_governor.py` | Quest 3 `72/90/120 Hz` monotonic `K=4 -> 1` loop shedding, `[0.45, 2.50] m` vergence, `<= 3.0 Hz` pulse, Voxel Emerald `#3C8527`/`#4ADE32`, `coppa_egress_bytes == 0` |

## Elastic Loop Contract Example

```json
{
  "wave": "DRY",
  "modelReference": "Dory2.0-4B",
  "licenseGate": "OpenMDW-1.1",
  "loopRange": [1, 4],
  "kvPolicy": {
    "mode": "last_loop",
    "fullAttentionSlots": 6,
    "gatedDeltaProductSlots": 23,
    "sharedVramCapMiB": 4740
  },
  "selfSpeculation": {
    "draftLoops": 1,
    "verifyLoops": [2, 3, 4],
    "lookaheadWindow": 4,
    "expectedSpeedup": 1.78
  },
  "runtimeFence": {
    "bindHost": "127.0.0.1",
    "flaTilelang": 0,
    "maxApprovals": 1
  }
}
```

## Related

- [ChaosMicroGen L2-Resident Sub-1-MB CPU Codegen](/chaos/agents/chaos-microgen-l2-cpu-codegen)
- [LongLive 2.0, Agentic LongLive, LongLive-Plug & Long-WAM Horizon Architecture](/chaos/agents/longlive-2-nvfp4-and-horizon-architecture)
- [Local Inference Compositor](/chaos/agents/local-inference-compositor)
- [Model Weights SPDX Governance](/chaos/governance/model-weights-spdx)
