# Local Inference Compositor, Cost-Law Arbitrator & XKV1 Prefix Guards

Verify-row cost-inequality arbitration (exit 75), zero-VRAM Neural Reflex draft control, 0600 Seqlock telemetry, and OECP-1/XKV1 hybrid KV prefix handoff across Chaos and SHAFT.

Canonical HTML: https://docs.automatest.org/chaos/agents/local-inference-compositor
Hub Index: https://docs.automatest.org/llms.txt

# Local Inference Compositor, Cost-Law Arbitrator & XKV1 Prefix Guards

External speculative decoding and cross-engine KV handoff only accelerate local LLM workloads when batched verification amortizes across rows and native Multi-Token Prediction (`--mtp`) is absent. Stacking external drafters atop native `--mtp` or omitting explicit `--n-gpu-layers` caps silently halves throughput or spills `20+ GiB` into pinned host RAM.

<figure style={{margin: '1.5rem 0'}}>
  <svg
    id="nsp-svg"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 780 272"
    width="780"
    height="272"
    role="img"
    aria-labelledby="nsp-title nsp-desc"
    style={{width: '100%', maxWidth: '780px', height: 'auto', display: 'block'}}
  >
    <title id="nsp-title">Local Inference Compositor: Cost-Law Exit 75 Arbitrator, Zero-VRAM Neural Reflex, and OECP-1 XKV1 Handoff</title>
    <desc id="nsp-desc">Three-stage local inference compositor showing Cost-Law Exit 75 Arbitrator, Zero-VRAM Neural Reflex with 0600 Seqlock, and OECP-1 XKV1 ABBA verification.</desc>
    <style>{`
      #nsp-svg { color-scheme: light dark; }
      [data-theme="light"] #nsp-svg { color-scheme: light; }
      [data-theme="dark"] #nsp-svg { color-scheme: dark; }
      #nsp-svg text { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
      #nsp-svg .nsp-bg { fill: light-dark(#FFFFFF, #00335C); stroke: light-dark(#526378, #FFFFFF); stroke-width: 1.5; }
      #nsp-svg .nsp-col { fill: light-dark(#FFFFFF, #00335C); stroke: light-dark(#00335C, #526378); stroke-width: 1.4; }
      #nsp-svg .nsp-card { fill: light-dark(#FFFFFF, #526378); stroke: light-dark(#526378, #FFFFFF); stroke-width: 1.25; }
      #nsp-svg .nsp-accent { fill: #C4162A; stroke: #C4162A; stroke-width: 1.25; }
      #nsp-svg .nsp-navy { fill: #00335C; stroke: light-dark(#00335C, #FFFFFF); stroke-width: 1.25; }
      #nsp-svg .nsp-hd { font-size: 13px; font-weight: 700; fill: light-dark(#00335C, #FFFFFF); }
      #nsp-svg .nsp-sub { font-size: 11px; font-weight: 500; fill: light-dark(#526378, #FFFFFF); }
      #nsp-svg .nsp-txt { font-size: 11px; font-weight: 600; fill: light-dark(#00335C, #FFFFFF); }
      #nsp-svg .nsp-inv { font-size: 11px; font-weight: 700; fill: #FFFFFF; }
      #nsp-svg .nsp-arr { stroke: light-dark(#C4162A, #FFFFFF); stroke-width: 2; fill: none; stroke-linecap: round; }
      @media (prefers-reduced-motion: reduce) { #nsp-svg * { animation: none !important; transition: none !important; } }
    `}</style>
    <rect className="nsp-bg" x="2" y="2" width="776" height="268" rx="12" />
    <rect className="nsp-col" x="19" y="22" width="234" height="228" rx="10" />
    <text className="nsp-hd" x="33" y="48">1. Cost-Law Arbitrator</text>
    <text className="nsp-sub" x="33" y="68">E[a] &gt; c_W - 1 + delta</text>
    <rect className="nsp-accent" x="33" y="82" width="206" height="34" rx="7" />
    <text className="nsp-inv" x="45" y="103">Native --mtp: yield (exit 75)</text>
    <rect className="nsp-card" x="33" y="126" width="206" height="34" rx="7" />
    <text className="nsp-txt" x="45" y="147">Block :18092 &amp; missing -ngl</text>
    <rect className="nsp-card" x="33" y="170" width="206" height="34" rx="7" />
    <text className="nsp-txt" x="45" y="191">VRAM cap &lt;= 4,740 MiB</text>
    <text className="nsp-sub" x="33" y="228">Routes direct to native engine</text>
    <path className="nsp-arr" d="M253 136 H271 M265 130 L271 136 L265 142" />
    <rect className="nsp-col" x="273" y="22" width="234" height="228" rx="10" />
    <text className="nsp-hd" x="287" y="48">2. Tier-1 Neural Reflex</text>
    <text className="nsp-sub" x="287" y="68">0 MiB extra VRAM (CPU L1)</text>
    <rect className="nsp-card" x="287" y="82" width="206" height="34" rx="7" />
    <text className="nsp-txt" x="299" y="103">9/10 EMA + 3-token suffix</text>
    <rect className="nsp-card" x="287" y="126" width="206" height="34" rx="7" />
    <text className="nsp-txt" x="299" y="147">Refusal probe (1..64) + loop</text>
    <rect className="nsp-navy" x="287" y="170" width="206" height="34" rx="7" />
    <text className="nsp-inv" x="299" y="191">0600 O_NOFOLLOW Seqlock</text>
    <text className="nsp-sub" x="287" y="228">Non-blocking &lt;= 5 loads</text>
    <path className="nsp-arr" d="M507 136 H525 M519 130 L525 136 L519 142" />
    <rect className="nsp-col" x="527" y="22" width="234" height="228" rx="10" />
    <text className="nsp-hd" x="541" y="48">3. OECP-1 / XKV1 &amp; ABBA</text>
    <text className="nsp-sub" x="541" y="68">KV + MLA + GatedDeltaNet</text>
    <rect className="nsp-card" x="541" y="82" width="206" height="34" rx="7" />
    <text className="nsp-txt" x="553" y="103">CRC-32 + 64B/4096B aligned</text>
    <rect className="nsp-accent" x="541" y="126" width="206" height="34" rx="7" />
    <text className="nsp-inv" x="553" y="147">Host prefix &lt;= 2,048 MiB</text>
    <rect className="nsp-navy" x="541" y="170" width="206" height="34" rx="7" />
    <text className="nsp-inv" x="553" y="191">ABBA + SHA-256 parity oracle</text>
    <text className="nsp-sub" x="541" y="228">Blocks loop collapse (&gt;=1.02x)</text>
  </svg>
</figure>

## Cross-Repository Architecture

| Surface | Module / Script | Primary Primitives | Hard Guardrail |
| :--- | :--- | :--- | :--- |
| **Chaos Engine** | `harness/skills/local-runtimes/scripts/inference_compositor.py` | `arbitrate_speculative_mode`, `NeuralReflex`, `validate_xkv_stream`, `SeqlockSnapshot`, `audit_benchmark_receipt` | `+0 B` L1 (`7,086 B`), `EXIT_YIELD_NATIVE = 75`, `<= 4,740 MiB` VRAM & `<= 2,048 MiB` host-RAM cap |
| **SHAFT** *(tracked in `AutomatestHQ/shaft#8617`, pending PR merge)* | `scripts/ci/inference_compositor_oracle.py` | `evaluate_abba_parity`, `evaluate_verify_row_cost`, `detect_double_speculation`, `verify_xkv1_slot` | `+0` Maven runtime deps, exact output token SHA-256 parity, IEEE CRC-32 check |
| **Chaos Control** | `core/local_inference_guard.py` | `write_seqlock_snapshot`, `read_seqlock_snapshot`, `validate_inference_launch`, `check_shm_channel_safe` | `MAX_APPROVALS = 1`, `0600` `O_NOFOLLOW`, blocks unauthenticated `:18092` & wildcard binds |
| **Chaos Terminal** | `scripts/inference_mesh_probe.py` | `read_seqlock_advisory`, `classify_mesh_endpoint`, `MeshInferenceStatus` | `<= 5`-load non-blocking HUD badges (`GREEN_NATIVE_MTP`, `GREEN_SPLICE`, `AMBER_YIELD_75`, `RED_QUARANTINED`) |
| **Chaos Cut** | `shared/scripts/llm_kv_slot_handoff.py` | `PrefixSlotLeaseTable`, `measure_prefix_reuse`, `plan_batch_caption_decode`, `ParkedPrefixSlot` | `chaoscut-kv-lease/1`, zero-PII, drains LLM VRAM slots before GPU ASR/TTS/dereverb stages |

## Five Core Mechanisms

1. **Verify-Row Cost Inequality & `exit 75` Do-No-Harm Yield:**
   - For batched verify width `W = K + 1` with relative verify cost `c_W = t_W / t_1` and draft overhead `delta`, external drafting accelerates generation strictly when `E[a] > c_W - 1 + delta`.
   - Whenever native `--mtp` / `--draft-mtp` is active, `--n-gpu-layers` is unset, VRAM exceeds `4,740 MiB`, or no width clears `1.02x`, the arbitrator exits with code `75` (`EXIT_YIELD_NATIVE`) so the supervisor routes directly to the unmodified engine.
2. **Tier-1 `Neural Reflex` (`0 MiB` Extra VRAM):**
   - Uses an integer rational `9/10` discounted EMA bandit paired with a 3-token suffix acceptance table, an absorbing-refusal guard (skipping EMA decay when `offered == 0` and probing width `1` on exponential intervals `1..64`), and an immediate `K -> 0` cyclic repetition-loop veto (`detect_repetition_loop`).
3. **`0600` `O_NOFOLLOW` Seqlock Advisory Snapshot (`<= 5` Loads):**
   - Publishes even-sequence GPU VRAM, thermal (`90C` warn, `95C` crit), native MTP, and prefix-slot SHA-256 state atomically via `core/local_inference_guard.py` while readers poll in at most `5` non-blocking loads.
4. **`OECP-1` & `XKV1` Hybrid KV + `GatedDeltaNet` Prefix Handoff:**
   - Verifies multilingual canonical probe token-ID SHA-256 parity (`compute_oecp_fingerprint`) and `XKV1` frame grammar (`DESC -> TOKENS? -> (CHUNK | STATE)* -> END`, IEEE CRC-32, `64B`/`4096B` alignment, zero trailing bytes) while capping parked host prefixes at `2,048 MiB` (`MAX_HOST_PREFIX_MIB`).
5. **Anti-Placebo `ABBA` Benchmark & Loop-Collapse Oracle:**
   - Requires interleaved `A-B-B-A` execution, geometric-mean speedup `>= 1.02x`, exact output token-ID SHA-256 equality across all four legs, and non-degenerate token diversity (`audit_benchmark_receipt`).

## Verification & CLI Usage

Audit an interleaved `ABBA` benchmark receipt and verify-row cost decision against the **Chaos Engine** compositor or the **SHAFT** CI oracle (`AutomatestHQ/shaft#8617`, pending PR merge):

```bash
# Inspect live seqlock mesh status in ChaosTerminal (<= 5 non-blocking loads)
python3 scripts/inference_mesh_probe.py --snapshot /run/user/$(id -u)/chaos-compositor.seqlock

# Verify ABBA parity, cost inequality, and --mtp guard in SHAFT CI (#8617, pending merge)
python3 scripts/ci/inference_compositor_oracle.py --report ./abba-report.json
```

## Clean-Room Provenance & Practitioner Firewalls

- **Clean-Room Reference (`0` copied lines):** `joshuaswarren/neuralsplice` (`main @ 17d71c706a5cb3b1987bbcecacb5042e974075b8`, `v1.1.0 @ 3cf35b7526cbc43489611965587bf49a8ccef7da`, `Apache-2.0`).
- **Enforced Practitioner Firewalls:**
  - **No Double-Speculation on Hybrid `MTP`:** Prevents `50%+` throughput collapse when resident `llama-server` already runs `--mtp` or `--draft-mtp` (`DOUBLE_SPECULATION_MTP_FORBIDDEN`).
  - **Mandatory Explicit `--n-gpu-layers` / `-ngl`:** Prevents silent CPU-layer spill regressions on multi-layer GGUF launches (`MISSING_GPU_OFFLOAD_CAP_FORBIDDEN`).
  - **Unauthenticated `:18092` Front-Door Quarantine:** Blocks unauthenticated OpenAI-compatible proxy binds lacking Bearer or hardware mTLS/SPKI pinning (`UNAUTHENTICATED_INFERENCE_DOOR_FORBIDDEN`).
  - **`<= 2,048 MiB` Parked Host-RAM Cap:** Prevents `20+ GiB` host-RAM pinned-embedding pressure on long-context (`240K`) sessions.

## Related

- [Adaptive Residual-Failure Sieve & Portfolio Cascades](/chaos/agents/adaptive-portfolio-evolution)
- [Host configuration details](/chaos/agents/host-configs)
- [Skill authoring and sync](/chaos/agents/skill-authoring-and-sync)
- [Skill Forge and overlays](/chaos/agents/skill-forge-and-overlays)
