# LongLive 2.0, Agentic LongLive, LongLive-Plug & Long-WAM Horizon Architecture

Clean-room dual-sink continuity, split code/weights/dataset SPDX firewall, sm_86 / 4740 MiB workstation admission, CPU failover parity, and stage-2 async E2E wall FPS contracts for long-horizon generation.

Canonical HTML: https://docs.automatest.org/chaos/agents/longlive-2-nvfp4-and-horizon-architecture
Hub Index: https://docs.automatest.org/llms.txt

# LongLive 2.0, Agentic LongLive, LongLive-Plug & Long-WAM Horizon Architecture

Wave `LLV` codifies clean-room long-horizon video and world-action governance across Chaos Engine, Chaos Cut, Chaos Control, SHAFT, Chaos Terminal, Automatest, One More Game, Chaos Hub, and Chaos VR. It prevents operators from conflating stage-1 diffusion FPS with stage-2 end-to-end wall FPS, executing unsupported `sm_100+` NVFP4 (`fouroversix`) or `sm_90+` FP8 kernels on `sm_86`, bypassing split-SPDX firewalls, or loading unsafe pickle checkpoints (`weights_only=False`).

:::info Status
The Wave `LLV` split-SPDX admission governor, dual-sink horizon planner, CPU failover validator, and stage-2 async E2E FPS ledger modules documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1527`](https://github.com/AutomatestHQ/chaos-engine/issues/1527), [`AutomatestHQ/chaos-cut#182`](https://github.com/AutomatestHQ/chaos-cut/issues/182), [`AutomatestHQ/chaos-control#441`](https://github.com/AutomatestHQ/chaos-control/issues/441), [`AutomatestHQ/shaft#8903`](https://github.com/AutomatestHQ/shaft/issues/8903), [`AutomatestHQ/chaos-terminal#387`](https://github.com/AutomatestHQ/chaos-terminal/issues/387), and [`AutomatestHQ/chaos-vr#157`](https://github.com/AutomatestHQ/chaos-vr/issues/157).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/longlive-2-horizon-architecture-light.svg"
    alt="LongLive 2.0 Dual-Sink Horizon Architecture (Light theme)"
    width="960"
    height="320"
    className="caliber-only-light"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    src="/img/chaos/longlive-2-horizon-architecture-dark.svg"
    alt="LongLive 2.0 Dual-Sink Horizon Architecture (Dark theme)"
    width="960"
    height="320"
    className="caliber-only-dark"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <figcaption>Figure 1: Dual-sink identity locking, KV-recache smoothing, and sm_86 / 4740 MiB workstation admission gate (CLS = 0.000).</figcaption>
</figure>

## Key Horizon Invariants

- **Split Three-Tuple SPDX Firewall**: Independently audits `code_spdx`, `weights_spdx`, and `dataset_spdx`; fails closed on unverified weights, `RoVid-X` (`CC-BY-4.0`), and non-permissive community agreements (`minimax-h3-community-license-agreement`).
- **Dual-Sink Identity & Local Shot Continuity**: Locks global entity memory cards under `cas://sha256/` (preventing long-horizon identity collapse past ~`120 s`) and rebinds local shot sinks with KV-recache overlap frames bounded to `halo_cost <= 0.15`.
- **Hardware & Compute-Capability Admission Gate**: Enforces `sm_86`, `4,740 MiB` shared workstation VRAM, `90 C` thermal cap, and `cuda:0` or Cloud-VM CPU failover (`parity <= 0.05`); rejects `sm_100+` NVFP4 (`fouroversix`), `sm_90+` FP8 kernels, and multi-GPU assumptions (`cuda:2`) on single-GPU `sm_86` workstations.
- **Checkpoint & Adapter Safety**: Blocks `weights_only=False` and `TORCH_FORCE_NO_WEIGHTS_ONLY_LOAD=1` RCE paths; isolates orthogonal `LongLive-Plug` LoRA adapters behind per-adapter SPDX verification and clean-room `Long-WAM` asymmetric `S = 12` mask contracts.
- **Stage-1 vs Stage-2 Async E2E Wall FPS Ledger**: Separates diffusion-only step FPS from end-to-end wall FPS including async VAE decode, muxing, and `--studio-dereverb` audio post-processing locked to `alimiter=level=0`.

## Research Lineage & Firewall Disposition

| Lineage | Admitted Clean-Room Mechanism | Fail-Closed Firewall Boundary |
| :--- | :--- | :--- |
| **LongLive 2.0** | `sink_size` global/local dual-sink continuity, halo-overlap sharding (`halo_cost <= 0.15`), KV-recache | Rejects `sm_100+` NVFP4 (`fouroversix`), `sm_90+` FP8, and multi-GPU `cuda:2` assumptions on `sm_86` |
| **Agentic LongLive** | Dual-sink entity memory cards and persistent-state revisit scoring | Blocks extra-GPU clusters and cloud service-account egress dependencies |
| **LongLive-Plug** | Orthogonal LoRA plug boundary across motion/camera/style adapters | Requires verified adapter `weights_spdx` before load |
| **Long-WAM** | Clean-room asymmetric MoT `S = 12` world-action horizon mask | Quarantines `TORCH_FORCE_NO_WEIGHTS_ONLY_LOAD=1`, `weights_only=False`, and `RoVid-X` (`CC-BY-4.0`) |
| **Restricted Community Models** | None (`0` code, `0` weights, `0` derived artifacts) | Hard-blocks `minimax-h3-community-license-agreement` and oversized (`>= 13 GB` / `>= 24 GB`) resident models on `4,740 MiB` workstations |

## Horizon Admission Contract Example

```json
{
  "wave": "LLV",
  "spdxTuple": ["code_spdx", "weights_spdx", "dataset_spdx"],
  "hardwareGate": {
    "targetArch": "sm_86",
    "maxSharedVramMiB": 4740,
    "maxThermalC": 90,
    "rejectedKernels": ["sm_100_nvfp4_fouroversix", "sm_90_fp8"],
    "cpuFailoverParityMax": 0.05
  },
  "dualSink": {
    "globalIdentityScheme": "cas://sha256/",
    "localShotKvRecache": true,
    "maxHaloCost": 0.15,
    "worldActionMaskHorizon": 12
  },
  "safety": {
    "weightsOnlyRequired": true,
    "blockedEnvFlags": ["TORCH_FORCE_NO_WEIGHTS_ONLY_LOAD=1"],
    "audioLimiter": "alimiter=level=0"
  }
}
```

## Related

- [Model Weights & SPDX Governance](/chaos/governance/model-weights-spdx)
- [NVMe KV Tiering & CRAQ](/chaos/agents/nvme-kv-tiering-and-craq)
- [Programmatic Video & Keyframe Engines](/chaos/guides/programmatic-video-and-keyframe-engines)
- [Chaos VR Realtime Cinema Media Core](/chaos/agents/chaos-vr-realtime-cinema-media-core)
