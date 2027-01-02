# Cross-Layer Shared Donor KV, Online-Softmax LSE Merging & 4-Axis SPDX Governance (Wave LKV)

Clean-room Wave LKV architecture distilling Zefan-Cai/LastKV (v0.2.0) DualSubspaceAdapter APC isolation, KeyRegainAdapter, guarded multi-zone LSE merging, 1+A Hybrid Sparse-Anchor retention, B=1 and cold-prefill crossover arbitration, and 4-axis SPDX firewalls across 10 repositories.

Canonical HTML: https://docs.automatest.org/chaos/agents/lastkv-shared-donor-kv-and-lse-governance
Hub Index: https://docs.automatest.org/llms.txt

# Cross-Layer Shared Donor KV, Online-Softmax LSE Merging & 4-Axis SPDX Governance

Wave `LKV` (`ADR-LKV-CE-001`, `ADR-LKV-CE-002`, and `ADR-LKV-DOC-001`) distills clean-room KV-cache sharing and numerical stability primitives from `Zefan-Cai/LastKV` (`v0.2.0` @ `71115545298b40119b997930ac8146f48e0d2bdc`, MIT root plus 23 Apache-2.0 overlay files) across ten ecosystem components with `0` copied upstream lines, `+0` third-party runtime dependencies, `+0 B` growth in `always-loaded-budget.json` (`7,083 B`), and `+0 B` growth in `src/css/tokens.css` (`2,965 B`).

:::info Status
The Wave `LKV` cross-layer shared donor KV governor, guarded multi-zone online-softmax `LSE` merger, `1+A` Hybrid Sparse-Anchor policy, crossover arbitrator, and 4-axis SPDX firewall documented on this page are tracked in upstream issues [`AutomatestHQ/chaos-engine#1556`](https://github.com/AutomatestHQ/chaos-engine/issues/1556), [`AutomatestHQ/chaos-cut#193`](https://github.com/AutomatestHQ/chaos-cut/issues/193), [`AutomatestHQ/chaos-control#457`](https://github.com/AutomatestHQ/chaos-control/issues/457), [`AutomatestHQ/shaft#8921`](https://github.com/AutomatestHQ/shaft/issues/8921), [`AutomatestHQ/chaos-terminal#405`](https://github.com/AutomatestHQ/chaos-terminal/issues/405), [`AutomatestHQ/automatest-brain#225`](https://github.com/AutomatestHQ/automatest-brain/issues/225), [`AutomatestHQ/omg-brain#132`](https://github.com/AutomatestHQ/omg-brain/issues/132), [`AutomatestHQ/chaos-vr#171`](https://github.com/AutomatestHQ/chaos-vr/issues/171), and [`AutomatestHQ/docs#1584`](https://github.com/AutomatestHQ/docs/issues/1584). The private control-plane (`Chaos Hub (private control plane)`) workstream is tracked internally.
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/lastkv-shared-donor-kv-architecture-light.svg"
    alt="Wave LKV Shared Donor KV and 4-Axis SPDX Governance Architecture (Light)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/lastkv-shared-donor-kv-architecture-dark.svg"
    alt="Wave LKV Shared Donor KV and 4-Axis SPDX Governance Architecture (Dark)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave LKV 4-axis SPDX firewall, B=1 and cold-32K crossover governor, 1+A Hybrid Sparse-Anchor guarded LSE merger, and immutable donor APC CAS isolation across 10 repositories (CLS = 0.000).</figcaption>
</figure>

## 1. Clean-Room Math & Immutable-Donor Adapters

Wave `LKV` keeps shared donor KV pages `(K_d, V_d)` immutable so Automatic Prefix Caching (`APC`) stays shared across concurrent agent sessions without duplicating pages per consumer layer.

```text
DualSubspaceAdapter:
  Q_past = Q * M_k^T
  (O_d, LSE_d) = Attn(Q_past, K_d, V_d)
  O_d_out = O_d * M_v

KeyRegainAdapter:
  gain = 1 + delta   (tile-local workspace, tile_s = 16,384, never persisted)
  v_scale = exp(log_scale)

Guarded Multi-Zone Online-Softmax LSE Merge:
  m = max_k(LSE_k)
  if m == -inf: return (0, -inf)   // guards empty-zone -inf - (-inf) = NaN
  w_k = exp(LSE_k - m)
  O_tot = sum_k(w_k * s_k * O_k) / sum_k(w_k)
  LSE_tot = m + ln(sum_k(w_k))
```

`ChunkBlendGate` anneals chunk `c-1` from own-layer KV to donor KV via `alpha = sigmoid(logit / max(T, 1e-4))`, while `StaticLastKVCache.write_tail_view()` writes speculative or candidate hook tokens past `committed_seq_len` without advancing the committed cursor.

## 2. Core Decisions & Five Verified Empirical Traps

1. **`ADR-LKV-CE-001` (`1+A` Hybrid Sparse-Anchor Retention)**: Pure `1L` donor sharing drops RULER 256K All-6 from `91.7%` to `87.5%` (`-4.2 pp`) on variable tracking (`vt`), masked when benchmark tables switch to Core-5 without `vt`. Adding `1` mid-network semantic anchor beside the `1` final donor layer (`2L`, `4.0 KiB/tok` BF16 vs `20 KiB/tok` full) plus local sliding chunk preserves multi-hop pointer fidelity while unlocking `4.0x-5.33x` concurrency above the full-KV batch wall.
2. **`ADR-LKV-CE-002` (Regime & VRAM Crossover Governor)**:
   - **Single-Stream `B=1` Decode Regression**: At `B=1` 128K (`r03_lastkv_qwen4_b1_extreme.json` vs `r03_qwen4_stock_b1_extreme.json`), `1L` sharing regresses decode from `146.41` to `121.65 tok/s` (`0.83x`) and worsens TTFT (`3.14 s` to `5.69 s`, `1.81x` slower). Crossover routing holds `FULL_KV` when `B < 4` and `seq_len <= 196K` with HBM headroom.
   - **`9.54x` Cold 32K Prefill Cliff**: Cold 32K prefix prefill spikes from `777.7 ms` to `7,419.47 ms` (`9.54x` slower, `r03_lastkv_qwen4_apc_mixed.json`). Two-tier warm APC prefix staging and a `COLD_PREFILL_LATENCY_CLIFF` (`> 2.0x`) circuit breaker prevent cold-start stalls.
   - **Workstation `4,740 MiB` Cap & `MAX_APPROVALS = 1`**: `LastKV-Qwen4-Preview` (`56.82B` total params: `~70 GB` BF16 GPU plus `~41 GB` CPU `ple_embedding.ngram_embedding`) exceeds the shared 6 GB GPU workstation (`<= 4,740 MiB` VRAM, `<= 24,576 MiB` host RAM, `90 C` / `95 C` thermal ceiling) and stays cloud-gated. `sm_86`-unsupported `FP8`/`NVFP4` KV modes fail closed.
3. **`ADR-LKV-DOC-001` (Zero-CLS Paired SVGs)**: Both `960x320` `data-geometry="caliber-v1"` SVGs stay strictly `< 3,584 B`, include `prefers-reduced-motion: reduce`, and leave `src/css/tokens.css` untouched (`+0 B`).
4. **Badge & Speedup Arithmetic Verification**: Separates aggregate `tok/s` throughput ratio from cumulative decoded-token ratio (`<= 0.08` drift ceiling) so headline ratios cannot silently drift across benchmark summaries.
5. **No Live `site-packages` Mutation**: Hard-bans `lastkv-patch-vllm` (`.orig_before_lastkv` overwriting 14 `vllm` files in `site-packages`) and `--trust-remote-code`.

## 3. 4-Axis SPDX Provenance Firewall

| Upstream Checkpoint / Tool | Declared Tag | Verified Forensic Constraint | Disposition |
| :--- | :--- | :--- | :--- |
| `Zefan-Cai/LastKV` (`v0.2.0`) | `MIT` + 23 `Apache-2.0` files | Clean-room math study only; `lastkv-patch-vllm` monkey-patcher mutates `site-packages` | Equations studied (`0` copied lines); `lastkv-patch-vllm` banned |
| `ZefanCai/LastKV-Qwen4-Preview` | `Apache-2.0` | `113.65 GB` (`~70 GB` GPU + `~41 GB` CPU `ple_embedding.ngram_embedding`) | Permissive license; OOM-gated off `4,740 MiB` workstation |
| `ZefanCai/LastKV-H3` | HF card `mit` | Upstream `MiniMax-H3` Community License excludes US/EU/UK/KR across weights, derivatives, services, **and outputs** | Hard-firewalled (weights, services, and outputs banned) |
| `ZefanCai/LastKV-NVS-DL3DV` | HF card `mit` | `DL3DV-10K` Non-Commercial Research & Educational Only + `0.5 * VGG19` ImageNet NC loss | Hard-firewalled (dataset and `VGG19` NC taint) |
| `ZefanCai/LastKV-NVS-Objaverse` | HF card `mit` | Unfiltered `allenai/objaverse` (`~77K` `CC-BY-NC*` + `16K` `CC-BY-SA`) + `0.5 * VGG19` ImageNet NC loss | Hard-firewalled (NC/SA mesh and `VGG19` taint) |
| `ZefanCai/LastKV-LLM-8B*` | Unlisted | `HTTP 401 Unauthorized` (unverifiable weights and license) | Hard-quarantined |

## 4. Prior-Art Comparison Summary

| Method | Training Cost | KV Reduction | Prefix-Cache (`APC`) Safe | Ecosystem Role |
| :--- | :--- | :--- | :--- | :--- |
| `1+A` Hybrid Sparse-Anchor (`ADR-LKV-CE-001`) | `< 0.1%` retrofit or routing | `-80.0%` (`2L`, `4.0 KiB/tok` BF16) | Yes | Adopted default above batch/length knee |
| LastKV (`sliding_1c`, `1L`) | `< 0.1%` retrofit | `-90.0%` Qwen4 / `-96.6%` H3 | Yes | High-batch reference (`-4.2 pp` RULER `vt`) |
| MiniCache | Training-free | `41%` (`5.02x` w/ 4-bit) | Yes | Zero-training baseline |
| TurboQuant | Training-free | `2.69x-4.4x` (3-4 bit) | Yes | Composable multiplicatively with `1+A` |
| YOCO / CLA / MLA | Pretrain from scratch | `50%` / `50%-67%` / `-93.3%` | Yes | Architectural reference when native |

## 5. Wave LKV 10-Repository Spoke Matrix

| Slot | Key | Repository / Component | Tracking | Enforced Clean-Room Invariants |
| :--- | :--- | :--- | :--- | :--- |
| `01/10` | `LKV-CE-E1` | `AutomatestHQ/chaos-engine` | `#1556` | `ADR-LKV-CE-001/002`, guarded `-inf` LSE merge, `1+A` planner, 4-axis SPDX firewall (`+0 B` L1) |
| `02/10` | `LKV-CUT-E1` | `AutomatestHQ/chaos-cut` | `#193` | Hybrid-Forcing shot planner, `O(1)` `16,384`-token tile scratch, non-mutating `preview_tail_shot`, `0 MiB` CPU failover |
| `03/10` | `LKV-CTL-E1` | `AutomatestHQ/chaos-control` | `#457` | Blocks `lastkv-patch-vllm`, `--trust-remote-code`, `sm_86` FP8, `41 GB` PLE overflow, `> 4,740 MiB` VRAM (`MAX_APPROVALS = 1`) |
| `04/10` | `LKV-SHF-E1` | `AutomatestHQ/shaft` | `#8921` | Pure JDK 17 (`-Xlint:all -Werror`) LSE equivalence, RULER All-6 `vt` gate, badge arithmetic oracle |
| `05/10` | `LKV-CT-E1` | `AutomatestHQ/chaos-terminal` | `#405` | Pure JDK 17 `?1049h`-safe Caliber v2.1 HUD strip (`<= 16,384 B`) |
| `06/10` | `LKV-ATB-E1` | `AutomatestHQ/automatest-brain` | `#225` | `B=1` vs `B=32` course swarm lab and `vt` trace-UUID retention check |
| `07/10` | `LKV-OMG-E1` | `AutomatestHQ/omg-brain` | `#132` | Non-mutating `score_hooks_tail_view`, `arz` + `<bdi dir="ltr">`, `LastKV-H3` output quarantine |
| `08/10` | `LKV-HUB-E1` | Chaos Hub (private control plane) | Internal | Immutable `donor_kv_cas` vs `adapter_session_cas`, `HTTP 401` quarantine, AG-UI 1.0 SSE |
| `09/10` | `LKV-CVR-E1` | `AutomatestHQ/chaos-vr` | `#171` | `24L -> 1L` NVS view-cache budgeter (`<= 4,740 MiB`), commercial-clean supervision, Quest 3 comfort |
| `10/10` | `LKV-DOC-E1` | `AutomatestHQ/docs` | `#1584` | `ADR-LKV-DOC-001` guide + paired `960x320` Caliber v2.1 SVGs (`+0 B` `tokens.css`) |

## 6. Wave LKV Contract Example

```json
{
  "wave": "LKV",
  "adrs": ["ADR-LKV-CE-001", "ADR-LKV-CE-002", "ADR-LKV-DOC-001"],
  "topology": {
    "defaultPolicy": "hybrid_sparse_anchor_1_plus_A",
    "adapters": ["DualSubspaceAdapter", "KeyRegainAdapter"],
    "tileWorkspaceTokens": 16384,
    "tailWriteCursorAdvance": false,
    "lseEmptyZoneGuard": "-inf_returns_zero_no_nan"
  },
  "crossoverGovernor": {
    "singleStreamHoldFullKvBelowBatch": 4,
    "singleStreamMaxSeqLen": 196608,
    "observedB1DecodeTokS": { "donor1L": 121.65, "stock": 146.41, "ratio": 0.83 },
    "observedCold32kPrefillMs": { "donor1L": 7419.47, "stock": 777.7, "ratio": 9.54 },
    "coldPrefillCliffBreakerRatio": 2.0,
    "ruler256kAll6Vt": { "donor1L": 87.5, "stock": 91.7, "deltaPp": -4.2 }
  },
  "spdxFirewall": {
    "blockedCheckpoints": ["LastKV-H3", "LastKV-NVS-DL3DV", "LastKV-NVS-Objaverse", "LastKV-LLM-8B*"],
    "blockedRegionsH3": ["US", "EU", "UK", "KR"],
    "blockH3Outputs": true,
    "blockSitePackagesPatcher": "lastkv-patch-vllm",
    "blockTrustRemoteCode": true
  },
  "workstationLimits": {
    "vramCapMiB": 4740,
    "hostRamCapMiB": 24576,
    "maxApprovals": 1
  }
}
```

## Related

- [NVMe KV Tiering & CRAQ](/chaos/agents/nvme-kv-tiering-and-craq)
- [Clean-Room Code-First 3D Studio & 3D Twin](/chaos/agents/bloodshot-codefirst-studio-and-3d-twin)
- [Chaos Control Fleet Mesh & Shared Remote UI](/chaos/guides/chaos-control-fleet-mesh-and-shared-remote-ui)
- [Queryable Render Gates & Review Loop](/chaos/agents/queryable-render-gates-and-review-loop)
