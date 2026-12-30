# NVMe KV tiering, 3FSK slots and CRAQ consistency

Clean-room DeepSeek 3FS-inspired single-GPU NVMe KV tiering, 4 KiB-aligned 3FSK prefix slots, CRAQ clean/dirty reader consistency, and five practitioner firewalls across SHAFT and Chaos.

Canonical HTML: https://docs.automatest.org/chaos/agents/nvme-kv-tiering-and-craq
Hub Index: https://docs.automatest.org/llms.txt

# NVMe KV tiering, 3FSK slots and CRAQ consistency

Single-GPU workstations reuse long repository and episode prefixes fastest when cold prefill is spilled to **4 KiB-aligned `3FSK` NVMe slots** instead of running a cluster-scale `hf3fs` RDMA/FUSE daemon. This page documents the clean-room architecture (`deepseek-ai/3FS`, MIT) adopted across SHAFT and Chaos.

<figure style={{margin: '1.5rem 0'}}>
  <img
    src="/img/chaos/nvme-kv-tiering-3fs.svg"
    alt="Three-tier 3FSK NVMe KV tiering pipeline showing 256-token chunks, NVMe crossover and TBW firewall, and CRAQ clean/dirty reader routing with USRBIO batch ring."
    width="800"
    height="272"
    style={{width: '100%', maxWidth: '800px', height: 'auto', display: 'block'}}
  />
</figure>

## Active repository surface

| Repository | Module / script | Role | Hard guardrail |
| :--- | :--- | :--- | :--- |
| `AutomatestHQ/chaos-engine` | `harness/skills/local-runtimes/scripts/nvme_kv_tiering.py` | Clean-room `3FSK` header verifier, daily TBW planner (`DEFAULT_MAX_DAILY_WRITE_MIB`), and `llama.cpp` / `vLLM` / `Ollama` KV planner | Stdlib-only, fail-closed validation |
| `AutomatestHQ/shaft` | `scripts/ci/nvme_kv_slot_oracle.py` | Cold-vs-warm selector parity, CRAQ thread check, crossover gate (`CROSSOVER_MIN_TOKENS = 16384`, `CROSSOVER_MIN_SPEEDUP = 5.0`), and `3FSK` CRC-32 verifier | `+0` Maven deps, quarantine `q4_0` drift when fidelity `< 1.0` |
| `AutomatestHQ/chaos-control` | `core/nvme_kv_slot_guard.py` | Single-approval NVMe KV-slot persistence guard (`MAX_APPROVALS = 1`) | `O_NOFOLLOW`, `MIN_FREE_NVME_BYTES`, `CLUSTER_3FS_SINGLE_NODE_FORBIDDEN`, `NVME_TBW_BUDGET_EXCEEDED` |
| `AutomatestHQ/chaos-terminal` | `scripts/nvme_kv_mesh_probe.py` | Non-blocking `<= 5`-load `0600` `O_NOFOLLOW` seqlock probe | `RED_KV_QUARANTINED` on `SINGLE_PC_HF3FS_MOUNT_FORBIDDEN`, `SYMLINKED_SLOT_DIR_FORBIDDEN`, or `< 16,384 MiB` free NVMe |
| `AutomatestHQ/chaos-cut` | `shared/scripts/nvme_episode_kv_store.py` | Content-addressed `3FSK` 256-token (`CHUNK_TOKENS = 256`), 4 KiB-aligned (`BLOCK_ALIGN_BYTES = 4096`) chunk spill/restore around full-VRAM media stages | `MAX_SHARED_VRAM_MIB` from house standards, `MAX_BOUNCE_RAM_MIB = 256`, `MIN_NVME_SCRATCH_FREE_MIB = 24576`, `< 0.5s` restore |
| `ShaftHQ/shafthq.github.io` | `docs-chaos/agents/nvme-kv-tiering-and-craq.mdx` | Architecture reference and engine truth table | Zero-CLS `800x272` dual-theme SVG (`< 3,584 B`) |

## PCIe-vs-prefill crossover equation

Warm NVMe restoration only beats cold prefill when prompt compute exceeds PCIe/NVMe transfer latency:

```text
speedup = t_cold_prefill / t_warm_restore >= 5.0   when prompt_tokens >= 16,384
```

Short prompts (`< 16,384` tokens) are flagged `SUB_CROSSOVER_SHORT_PROMPT` and routed compute-direct (`GREEN_COMPUTE_DIRECT`).

## Single-GPU engine configuration truth table

| Engine | NVMe / prefix persistence | KV quantization rule | Recommended single-PC posture |
| :--- | :--- | :--- | :--- |
| **llama.cpp** | `--slot-save-path` on local NVMe with `0700` dir | Avoid `-ctv q4_0` on selector-healing prompts | Explicit `--n-gpu-layers`, `<= 4,740 MiB` VRAM |
| **vLLM-LMCache** | Local disk tier with 256-token chunking | Match descriptor SHA-256 across workers | CRAQ clean-version reads only; cap bounce RAM |
| **Ollama** | Keep-alive slot pinning; no cluster FUSE | Planner defaults to `OLLAMA_KV_CACHE_TYPE=q8_0` (override to `f16` if parity drifts) | Unload before full-VRAM ASR/TTS/Remotion stages |

## Probe and verify a slot report

Run the Chaos Terminal workstation probe or SHAFT CI oracle against a local snapshot or report JSON:

```bash
python3 scripts/nvme_kv_mesh_probe.py --snapshot /run/user/$(id -u)/chaos-nvme-kv.seqlock
python3 scripts/ci/nvme_kv_slot_oracle.py --report ./nvme-kv-report.json
```

## Five firewalled hazards

1. **Single-PC `hf3fs` RDMA/FUSE mounts**: Do not mount cluster `hf3fs` on a single workstation (`SINGLE_PC_HF3FS_MOUNT_FORBIDDEN` / `CLUSTER_3FS_SINGLE_NODE_FORBIDDEN`).
2. **Symlinked slot directories**: Reject symlinked paths and symlink ancestors via `O_NOFOLLOW` (`SYMLINKED_SLOT_DIR_FORBIDDEN`).
3. **NVMe exhaustion and SSD wear**: Enforce `>= 16,384 MiB` free reserve on workstation probes (`>= 24,576 MiB` render scratch in Chaos Cut) and daily TBW write budgets (`AMBER_TBW_OR_DIRTY`).
4. **KV quantization drift**: Quarantine `-ctv q4_0` slots whenever selector-healing fidelity drops below `1.0` (`KV_QUANT_DRIFT_QUARANTINED`).
5. **Dirty or stale CRAQ reads**: Parallel readers may only consume the latest `CLEAN` committed version (`DIRTY_READ_OBSERVED` / `STALE_VERSION_READ`).

## Related

- [Local inference compositor](/chaos/agents/local-inference-compositor)
- [ICM filesystem architecture](/chaos/agents/icm-filesystem-architecture)
- [Local voice and dubbing](/chaos/agents/local-voice-dubbing-and-provenance)
