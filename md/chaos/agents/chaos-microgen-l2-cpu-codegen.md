# ChaosMicroGen: L2-Resident Sub-1-MB CPU Codegen

Clean-room architecture guide for L2-resident sub-1-MB signed .cmg1 CPU codegen cartridges, CopyAST-PDA pointer-copy grounding, Shannon-entropy abstention (exit 75), and the 200k-vocab embedding impossibility proof.

Canonical HTML: https://docs.automatest.org/chaos/agents/chaos-microgen-l2-cpu-codegen
Hub Index: https://docs.automatest.org/llms.txt

# ChaosMicroGen (`Wave CMG`): L2-Resident Sub-1-MB CPU Codegen

ChaosMicroGen pairs `< 1,048,576 B` signed `.cmg1` cartridges with Pushdown-Automaton CFG constraints (`CopyAST-PDA`), `@sym` pointer-copy grounding, and a Shannon-entropy abstention gate (`H > tau` -> `CMG_ABSTAIN`, exit code `75`) to synthesize structured JS, TSX, JSON-RPC, and DSL steps on a single CPU thread with `0 MiB` GPU VRAM.

:::info Status
The Wave `CMG` `.cmg1` codec, CopyAST-PDA transducer, Shannon-entropy abstention gate, and JDK 17 spoke compilers documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1498`](https://github.com/AutomatestHQ/chaos-engine/issues/1498), [`AutomatestHQ/chaos-cut#168`](https://github.com/AutomatestHQ/chaos-cut/issues/168), [`AutomatestHQ/chaos-control#417`](https://github.com/AutomatestHQ/chaos-control/issues/417), [`AutomatestHQ/shaft#8869`](https://github.com/AutomatestHQ/shaft/issues/8869), [`AutomatestHQ/chaos-terminal#373`](https://github.com/AutomatestHQ/chaos-terminal/issues/373), and [`AutomatestHQ/chaos-vr#144`](https://github.com/AutomatestHQ/chaos-vr/issues/144).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/chaos-microgen-architecture-light.svg"
    alt="ChaosMicroGen L2-Resident Sub-1-MB CPU Codegen Architecture (Light theme)"
    width="960"
    height="320"
    className="caliber-only-light"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    src="/img/chaos/chaos-microgen-architecture-dark.svg"
    alt="ChaosMicroGen L2-Resident Sub-1-MB CPU Codegen Architecture (Dark theme)"
    width="960"
    height="320"
    className="caliber-only-dark"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <figcaption>Figure 1: ChaosMicroGen .cmg1 L2 cartridge, CopyAST-PDA CFG masking, and Shannon-entropy escalation gate (CLS = 0.000).</figcaption>
</figure>

## 200k-Vocabulary Embedding Impossibility

Even at `1.58` bits per weight (ternary packed) and minimal hidden dimension `d = 64`, an `o200k_base` embedding table (`V = 200,019`) requires:

`ceil(200,019 * 64 * 1.58 / 8) = 2,528,241 B` (~`2.41 MiB`, or `6.40 MB` at INT4 and `12.80 MB` at INT8), exceeding both the `1,048,576 B` cartridge cap and a typical `2 MiB` L2 cache slice. Sub-1-MB CPU codegen therefore decodes over compact domain AST/CFG productions plus `@sym` pointer-copy symbol slots rather than giant dense vocabularies, and reports `o200k_base` tokens post-hoc.

## Clean-Room Safety and Escalation Invariants

1. **Signed L2-Resident `.cmg1` Cartridges**: Every cartridge enforces `< 1,048,576 B`, `O_NOFOLLOW` file opening, 40-hex commit pinning, SHA-256 content addressing (`cas://sha256/`), 64-byte Ed25519 signature checks, and fail-closed rejection of raw `.pkl`/`.pt` pickles and copyleft/non-commercial licenses.
2. **CopyAST-PDA Pointer-Copy Grounding**: Separates grammar production selection from caller identifier binding so structured JS, TSX, `ChaosEnvelope v3.2`, and Fluent-DSL outputs maintain `100%` CFG validity and `100%` caller symbol grounding with `0 MiB` GPU VRAM.
3. **Shannon-Entropy Abstention Gate (`H > tau`)**: Detects out-of-distribution algorithmic prompts at microsecond overhead and returns `CMG_ABSTAIN` (exit code `75`) to escalate cleanly to `Dexter-1-0.8B`, `Qwen3-VL-2B`, or frontier LLMs rather than hallucinating invalid code.
4. **Workstation Distillation Firewall**: Offline cartridge distillation respects the shared workstation `<= 4,740 MiB` VRAM cap, while runtime inference stays strictly `0 MiB` GPU VRAM single-core CPU.

## 10-Repository Wave CMG DAG

| Code | Repository | Role |
| :--- | :--- | :--- |
| `CMG-CE-E1` | `AutomatestHQ/chaos-engine` | `.cmg1` `O_NOFOLLOW` codec, `CopyAST-PDA` transducer, entropy gate (`exit 75`), SPDX/workstation firewall (`+0 B` L1) |
| `CMG-CUT-E1` | `AutomatestHQ/chaos-cut` | CPU-only (`0 MiB` VRAM) Remotion TSX & FFmpeg `-protocol_whitelist file,pipe` `alimiter=level=0` compiler |
| `CMG-CTL-E1` | `AutomatestHQ/chaos-control` | `ChaosEnvelope v3.2` Tier-0 & 3-tier (`tier1_a11y -> tier2_oculix -> tier3_norm_coords`) pointer-copy synthesizer |
| `CMG-SHF-E1` | `AutomatestHQ/shaft` | Pure-JDK 17 GPU-less CI Fluent-DSL & locator synthesizer with `NOFOLLOW_LINKS` and `ABSTAIN_AMBIGUOUS_DOM` |
| `CMG-CT-E1` | `AutomatestHQ/chaos-terminal` | Off-UI-thread PTY grammar & HUD strip (`1,500 ms` SIGWINCH guard, `<= 16 KiB` snapshot, `<= 48 KiB` mTLS frame) |
| `CMG-ATB-E1` | `AutomatestHQ/automatest-brain` | Brand v1.1 (`#FFFFFF` plate) `< 64 KB` Java 25 / Selenium / JUnit 6 / Allure 3 exercise CFG cartridge |
| `CMG-OMG-E1` | `AutomatestHQ/omg-brain` | Formula v9.3 `< 64 KB` Egyptian AR + `<bdi dir="ltr">` English gaming noun RTL pill CFG cartridge |
| `CMG-HUB-E1` | `chaos-hub` | `cas://sha256/` `.cmg1` store (Ed25519 + SPDX gate), RFC 6902 JSON-Patch transducer, AG-UI 1.0 SSE bridge |
| `CMG-CVR-E1` | `AutomatestHQ/chaos-vr` | `0 MiB` VRAM Quest 3 & workstation diegetic HUD scene-manifest and comfort-clamped shader-preset DSL compiler |
| `CMG-DOC-E1` | `AutomatestHQ/docs` | L2-resident sub-1-MB CPU codegen architecture guide and paired zero-CLS Caliber v2.1 SVGs |

## `.cmg1` Cartridge Contract Example

```json
{
  "wave": "CMG",
  "format": "cmg1",
  "maxCartridgeBytes": 1048576,
  "runtimeGpuVramMiB": 0,
  "distillationWorkstationVramCapMiB": 4740,
  "openFlags": ["O_NOFOLLOW"],
  "signatureAlgorithm": "Ed25519",
  "casScheme": "cas://sha256/",
  "abstention": {
    "signal": "CMG_ABSTAIN",
    "exitCode": 75,
    "entropyThresholdRangeBits": [1.5, 1.8]
  },
  "blockedArtifacts": [".pkl", ".pt", "GPL", "AGPL", "CC-BY-NC"]
}
```

## Related

- [Local Inference Compositor](/chaos/agents/local-inference-compositor)
- [Local Models & Subrecipes](/chaos/guides/local-models-and-subrecipes)
- [Mechanical Done Gate & Test Integrity](/chaos/agents/mechanical-done-gate-and-test-integrity)
- [Model Weights & SPDX Governance](/chaos/governance/model-weights-spdx)
