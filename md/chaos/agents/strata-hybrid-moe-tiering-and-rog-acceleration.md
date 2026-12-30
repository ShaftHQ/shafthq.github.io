# Strata Hybrid MoE Tiering and Workstation GPU Acceleration

Clean-room 3-tier VRAM, Arena RAM, and NVMe PLE MoE residency architecture for 6 GB GPU workstations and Android edge failover.

Canonical HTML: https://docs.automatest.org/chaos/agents/strata-hybrid-moe-tiering-and-rog-acceleration
Hub Index: https://docs.automatest.org/llms.txt

# Strata Hybrid MoE Tiering and Workstation GPU Acceleration

Wave **STR** introduces a zero-dependency, clean-room 3-tier MoE residency governor spanning `chaos-engine`, `chaos-cut`, `chaos-control`, `shaft`, `chaos-terminal`, `automatest-brain`, `omg-brain`, `chaos-hub`, `chaos-vr`, and this documentation portal.

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/strata-hybrid-moe-tiering-light.svg"
    alt="Wave STR 3-Tier Hybrid MoE Architecture (Light)"
    width="840"
    height="320"
    loading="eager"
    style={{ width: '100%', height: 'auto', aspectRatio: '840 / 320' }}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/strata-hybrid-moe-tiering-dark.svg"
    alt="Wave STR 3-Tier Hybrid MoE Architecture (Dark)"
    width="840"
    height="320"
    loading="eager"
    style={{ width: '100%', height: 'auto', aspectRatio: '840 / 320' }}
  />
</figure>

## Hardware Budget & Live Bug Fixes

| Component | Baseline Failure | Wave STR Fix |
| --- | --- | --- |
| Workstation GPU VRAM (6 GB class) | Unbounded local inference server exceeded `4,740 MiB` VRAM cap (`28.5 tok/s`) | `strata-poly --family qwen4-gsq-swift` bounds VRAM to `~4,367 MiB` (`38-52 tok/s`, `2.7x-3.5x` faster prefill) |
| Host RAM (~24 GiB class + `earlyoom`) | Unbounded arena risks `earlyoom` SIGTERM under sustained context growth | `--resident-budget-gib 11` leaves `> 7.5 GiB` host RAM headroom |
| OpenBot chat template | `reasoning_effort="medium"` crash & `#804` prefix-cache break | Normalize `medium -> high`, `preserve_thinking=False`, `"warm_start": true` |
| Failover & PCVR co-residency | No GPU lease arbitration during NVENC / `90 Hz` PCVR | Automatic paired Android edge failover (`Qwen3-4B-Instruct-2507-Q4_K_M`, `2.326 GiB`) via local router |

## SPDX & Model License Firewall

- **ALLOW**: `Niko1221/Strata` (`MIT`), `simplexai-labs/PolyStrata` (`MIT`), `ISTA-DASLab` GSQ-RCO/PLE (`Apache-2.0`), `Qwen/Qwen4-35B-A3B` (`Apache-2.0`), `ukisai/Swift-Qwen4-35B-A3B` (`Apache-2.0`), `google/gemma-4-26B-A4B-it` (`Apache-2.0`), `Qwen3-4B-Instruct-2507` (`Apache-2.0`).
- **BLOCK**: `mistralai/NemoChonk-Nano-95B-A7B-Preview` (`Mistral-5-Ecosystem`), `LiquidAI/LFM2.5-24B-A2B` (`LFM-Open-10M`), `RustingStudio/RustingStrata` (`RustingStrata-1.0`), `Tencent/Hy4.1-Flash` (`Tencent-HY`), and `Qwen-Community-1.0` `.basalt` packs.

## Example Invocation

```bash
strata-poly --family qwen4-gsq-swift --vram-cap-mib 4740 --resident-budget-gib 11 --failover-port <edge-port>
```

## Related

- [NVMe KV Tiering & CRAQ Replication](/chaos/agents/nvme-kv-tiering-and-craq)
- [Local Inference Compositor](/chaos/agents/local-inference-compositor)
- [Model Weights SPDX Governance](/chaos/governance/model-weights-spdx)
