# Local voice synthesis, dubbing autofit and provenance governance

Clean-room Vulkan GGUF quant arbitration, commercial SPDX model-weight gating, measured-rate dubbing autofit, transactional pronunciation lexicons, and producer-only watermark provenance across Chaos and SHAFT.

Canonical HTML: https://docs.automatest.org/chaos/agents/local-voice-dubbing-and-provenance
Hub Index: https://docs.automatest.org/llms.txt

# Local voice synthesis, dubbing autofit and provenance governance

Use this guide to run local voice generation, dubbing autofit, and provenance checks across ChaosEngine, ChaosCut, ChaosControl, SHAFT, ChaosTerminal, and ChaosHub without copying AGPL source code.

<figure style={{margin: '1.5rem 0'}}>
  <img
    src="/img/chaos/voicestudio-cleanroom-pipeline.svg"
    alt="Clean-room local voice, dubbing, and provenance four-stage pipeline covering GGUF and SPDX gating, lexicon and autofit, chapter cache and lease, and provenance QA."
    width="780"
    height="272"
    style={{width: '100%', maxWidth: '780px', height: 'auto', display: 'block'}}
  />
</figure>

## Cross-repository architecture surface

| Repository | Module | Core responsibility | Hard guardrail |
| :--- | :--- | :--- | :--- |
| `AutomatestHQ/chaos-engine` | `harness/skills/local-runtimes/scripts/voicestudio_runtime_governor.py` | `skills-lock.json` verification (`verify_skills_lock_manifest`), PyTorch-free Vulkan/APU quant arbitration (`arbitrate_gguf_speech_quant`: `BF16` / `Q8_0` / `Q4_K_M`), checksum-first install checks, and file-backed MCP audio externalization (`output_mode="files"`) | `MAX_SHARED_WORKSTATION_VRAM_MIB = 4740`, `HF_HUB_OFFLINE=1` test isolation |
| `AutomatestHQ/chaos-cut` | `shared/scripts/voicestudio_dub_and_narration.py` | Commercial SPDX allowlist (`_COMMERCIAL_SPDX_ALLOWLIST` / `_is_commercial_spdx_allowed`), measured per-voice dubbing autofit (`0.88x`..`1.15x`), pronunciation lexicon and currency verbalizer, SHA-256 chapter cache, producer-only watermark rule | `VOCAL_STEM_TARGET_LUFS = -16.0`, master loudness from house standards (`loudness.integrated_lufs`) |
| `AutomatestHQ/chaos-control` | `core/voice_worker_and_mcp_guard.py` | Single-approval `VoiceBatchDubLease`, cleartext LAN PIN (`CLEARTEXT_LAN_PIN_FORBIDDEN`) and wildcard-CORS `tts-server` (`WILDCARD_CORS_TTS_SERVER_FORBIDDEN`) blocks, proxy admin guard, install-dir data wipe prevention (`STORAGE_INSIDE_INSTALL_DIR_FORBIDDEN`), stale progress eviction | `MAX_APPROVALS = 1` (`ADR-003` / `ADR-005`), `0600` `O_NOFOLLOW` |
| `AutomatestHQ/shaft` | `scripts/ci/voice_media_contract_oracle.py` | PCM16 RIFF/WAV, SHA-256, quiet-speech RMS (`MIN_QUIET_SPEECH_RMS_DBFS = -52.0`), multi-speaker timeline non-overlap, streaming TTFA window (`MAX_STREAM_FIRST_AUDIO_CHARS = 240`, `MAX_STREAM_TTFA_MS = 1500.0`), `sys.modules` world-purge isolation | `+0` Maven runtime dependencies (`pom.xml` untouched) |
| `AutomatestHQ/chaos-terminal` | `scripts/voice_dictation_and_dub_mesh_probe.py` | `<= 5`-load `0600` seqlock probe emitting `GREEN_VOICE_READY`, `GREEN_STT_PARKED`, `AMBER_DUB_RESUMABLE`, and `RED_VOICE_QUARANTINED` mobile HUD badges | `MAX_VRAM_MIB = 4740`, `versionCode="31"` frozen, zero `SIGWINCH` |
| `MohabMohie/chaos-hub` | `chaoshub/services/voice_studio_governance.py` | Per-agent voice identity binding, commercial SPDX (`ALLOWED_COMMERCIAL_SPDX` / `is_spdx_commercial_cleared`) and 64-hex `consent_receipt_sha256` ledger, failure dedupe, and 6-stage **AG-UI 1.0** dubbing projector (`upload`, `transcribe`, `translate`, `generate`, `qc`, `export`) | Validated through `chaoshub.services.agui_codec.validate_event` |

## Audit quant arbitration and voice mesh state

Evaluate a GGUF quant request and inspect a workstation seqlock snapshot:

```bash
python3 harness/skills/local-runtimes/scripts/voicestudio_runtime_governor.py --quant-json '{"probe_tier": "vulkaninfo_full", "dedicated_vram_mib": 6144, "bf16_shader_native": false}'
python3 scripts/voice_dictation_and_dub_mesh_probe.py --snapshot /run/user/$(id -u)/chaos-voice.seqlock
```

## Six firewalled upstream hazards

1. **App license vs. weight license split**: Permissive or commercial app licenses never re-license non-commercial default speech weights. Commercial renders fail closed unless both engine and weights pass SPDX allowlist checks and speaker consent verification.
2. **Unverified `BF16` Vulkan support**: GPUs at or above `GGUF_BF16_VRAM_FLOOR_MIB = 12288` without native `bf16_shader_native` support (or on `vulkaninfo_summary` probes) select `Q8_0` (`945` MiB weight estimate) over `BF16` (`1600` MiB) to avoid emulated bfloat16 slowdowns.
3. **Cleartext LAN PIN and wildcard-CORS servers**: Plain-HTTP `X-OmniVoice-Pin` shares, wildcard-CORS resident `tts-server` ports, and unauthenticated proxy admin routes are rejected fail-closed.
4. **Install-directory data wipes**: Voice profiles, project files, and model caches inside `app_install_dir` are blocked upfront so upgrades or uninstalls never delete user assets.
5. **Producer-only synthetic watermarking**: Pure audio transcoders never stamp synthetic watermarks onto human presenter takes, while synthetic producer routes fail closed if the offline embedder is unavailable.
6. **Inline base64 audio context bloat**: Voice MCP tools externalize generated audio to confined workspace files (`output_mode="files"` or `"both"`) instead of streaming base64 WAV payloads into agent transcripts.

## Related

- [ICM filesystem architecture](/chaos/agents/icm-filesystem-architecture)
- [Contrastive creative QC](/chaos/agents/contrastive-creative-qc)
- [NVMe KV tiering and CRAQ](/chaos/agents/nvme-kv-tiering-and-craq)
